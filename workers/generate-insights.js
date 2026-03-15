/**
 * 3D TSI — Industry Insights Generator
 * Cloudflare Worker with Cron Trigger
 * 
 * Generates daily industry articles using Gemini API
 * and AI images using Google Imagen 4, then stores
 * them in Cloudflare KV with 14-day auto-expiry.
 * 
 * Required bindings:
 *   INSIGHTS  — KV namespace for article storage
 *   GEMINI_API_KEY — Gemini API key (environment variable)
 * 
 * Cron Trigger: 0 14 * * *  (6 AM Pacific / 2 PM UTC)
 */

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
const IMAGEN_URL = "https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict";

// 14 days in seconds for KV TTL
const ARTICLE_TTL = 14 * 24 * 60 * 60;

// Industry topics with specific focus areas for low-voltage systems integration
const TOPICS = [
    {
        category: "Security Systems",
        prompts: [
            "latest trends in enterprise video surveillance and VMS platforms",
            "new developments in AI-powered video analytics for commercial security",
            "emerging access control technologies including mobile credentials and biometrics",
            "cloud-based security system architecture for multi-site deployments"
        ]
    },
    {
        category: "Structured Cabling",
        prompts: [
            "BICSI standards updates and best practices for structured cabling infrastructure",
            "Cat6A vs fiber optic deployment strategies for modern data centers",
            "high-density cabling solutions for enterprise environments",
            "cable management innovations and pathway design for large-scale installations"
        ]
    },
    {
        category: "Audio & Video",
        prompts: [
            "modern AV-over-IP solutions and their impact on commercial installations",
            "enterprise conferencing technology trends including Microsoft Teams Rooms and Zoom Rooms",
            "digital signage innovations and content management for commercial spaces",
            "unified communication system design for hybrid work environments"
        ]
    },
    {
        category: "Networking",
        prompts: [
            "WiFi 7 and next-generation wireless deployment strategies for enterprise",
            "zero trust network architecture implementation for commercial buildings",
            "SD-WAN and SASE trends for multi-site enterprise deployments",
            "network infrastructure requirements for IoT and smart building systems"
        ]
    },
    {
        category: "Fire & Life Safety",
        prompts: [
            "NFPA code updates and their impact on fire alarm system design",
            "mass notification system technologies and emergency communication trends",
            "integration of fire alarm systems with building automation and security",
            "advancements in fire detection technology including multi-sensor detectors"
        ]
    },
    {
        category: "Industry Trends",
        prompts: [
            "convergence of physical security and cybersecurity in enterprise environments",
            "how AI and machine learning are transforming low-voltage systems integration",
            "sustainable building technology and energy-efficient system design",
            "government and federal facility security compliance requirements and updates"
        ]
    }
];

function getRandomTopic() {
    const topicGroup = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const prompt = topicGroup.prompts[Math.floor(Math.random() * topicGroup.prompts.length)];
    return { category: topicGroup.category, prompt };
}

function getTodayKey() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `article:${year}-${month}-${day}`;
}

async function generateArticle(apiKey, topic) {
    const systemPrompt = `You are a technical writer for 3D Technology Services, a leading low-voltage systems integrator operating across 11 US states since 1998. Write professional, informative industry insight articles.

RULES:
- Write exactly ONE article about the given topic
- Keep it between 300-500 words
- Use a professional but accessible tone
- Include actionable insights or practical implications for facility managers and IT directors
- Do NOT use markdown formatting - use plain text with paragraph breaks
- Do NOT include any disclaimers, source citations, or "AI-generated" notices
- Write as if you are a senior engineer sharing industry knowledge

RESPOND IN THIS EXACT JSON FORMAT:
{
  "title": "Article title here",
  "summary": "One sentence summary (under 30 words)",
  "body": "Full article text with paragraph breaks using \\n\\n"
}`;

    const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `${systemPrompt}\n\nWrite an industry insight article about: ${topic.prompt}`
                }]
            }],
            generationConfig: {
                temperature: 0.8,
                maxOutputTokens: 1024,
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) throw new Error('No content returned from Gemini');

    // Parse JSON response
    const article = JSON.parse(text);

    return {
        title: article.title,
        summary: article.summary,
        body: article.body,
        category: topic.category,
        date: new Date().toISOString(),
        id: getTodayKey()
    };
}

/**
 * Generate an article hero image using Google Imagen 4.
 * Returns a base64-encoded PNG string, or null on failure.
 */
async function generateImage(apiKey, article) {
    const imagePrompt = `Professional, clean, modern photograph for a technology industry article titled "${article.title}". Category: ${article.category}. Style: corporate technology editorial, sleek lighting, minimal composition, no text overlays, no watermarks. Photorealistic.`;

    try {
        const response = await fetch(`${IMAGEN_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                instances: [{ prompt: imagePrompt }],
                parameters: {
                    sampleCount: 1,
                    aspectRatio: '16:9',
                    personGeneration: 'dont_allow'
                }
            })
        });

        if (!response.ok) {
            console.warn(`Imagen API error: ${response.status}`);
            return null;
        }

        const data = await response.json();
        const imageBytes = data.predictions?.[0]?.bytesBase64Encoded;

        if (!imageBytes) {
            console.warn('No image data returned from Imagen');
            return null;
        }

        return imageBytes;
    } catch (err) {
        console.warn('Image generation failed (non-blocking):', err.message);
        return null;
    }
}

export default {
    // Cron trigger handler — runs daily
    async scheduled(event, env, ctx) {
        const key = getTodayKey();

        // Don't regenerate if today's article already exists
        const existing = await env.INSIGHTS.get(key);
        if (existing) {
            console.log(`Article already exists for today: ${key}`);
            return;
        }

        const topic = getRandomTopic();
        console.log(`Generating article: ${topic.category} — ${topic.prompt}`);

        try {
            const article = await generateArticle(env.GEMINI_API_KEY, topic);

            // Generate a matching hero image (non-blocking on failure)
            const imageBase64 = await generateImage(env.GEMINI_API_KEY, article);
            if (imageBase64) {
                article.image = imageBase64;
                console.log('✓ Image generated successfully');
            } else {
                console.log('⚠ Article saved without image');
            }

            // Store with 14-day TTL (auto-deletes)
            await env.INSIGHTS.put(key, JSON.stringify(article), {
                expirationTtl: ARTICLE_TTL
            });

            console.log(`✓ Article stored: "${article.title}" (expires in 14 days)`);
        } catch (err) {
            console.error('Article generation failed:', err);
        }
    },

    // Also allow manual trigger via HTTP for testing
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === '/generate' && request.method === 'POST') {
            const key = getTodayKey();
            const topic = getRandomTopic();

            try {
                const article = await generateArticle(env.GEMINI_API_KEY, topic);

                // Generate a matching hero image
                const imageBase64 = await generateImage(env.GEMINI_API_KEY, article);
                if (imageBase64) article.image = imageBase64;

                await env.INSIGHTS.put(key, JSON.stringify(article), {
                    expirationTtl: ARTICLE_TTL
                });

                // Return article without huge base64 blob to keep response small
                const { image, ...articleMeta } = article;
                return new Response(JSON.stringify({
                    success: true,
                    article: articleMeta,
                    hasImage: !!image
                }), {
                    headers: { 'Content-Type': 'application/json' }
                });
            } catch (err) {
                return new Response(JSON.stringify({ error: err.message }), {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        return new Response('3D TSI Insights Generator', { status: 200 });
    }
};
