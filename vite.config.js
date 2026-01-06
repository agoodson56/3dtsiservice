const { resolve } = require('path')
const { defineConfig } = require('vite')

module.exports = defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                specials_portal: resolve(__dirname, '3dtsiholidayspecial.html'),
                specials_portal_new: resolve(__dirname, '3dtsinewyearslaspecial.html'),
                brand: resolve(__dirname, 'brand.html'),
                case: resolve(__dirname, 'case.html'),
                certification: resolve(__dirname, 'certification.html'),
                customer: resolve(__dirname, 'customer.html'),
                debug: resolve(__dirname, 'debug.html'),
                firmware: resolve(__dirname, 'firmware.html'),
                government: resolve(__dirname, 'government.html'),
                logos: resolve(__dirname, 'logos.html'),
                no_specials: resolve(__dirname, 'no-specials.html'),
                oncall: resolve(__dirname, 'oncall.html'),
                podcast: resolve(__dirname, 'podcast.html'),
                roi: resolve(__dirname, 'roi.html'),
                sla: resolve(__dirname, 'sla.html'),
                tech_brain: resolve(__dirname, 'tech-brain.html'),
                why3d: resolve(__dirname, 'why3d.html')
            }
        }
    }
})
