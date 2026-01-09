const { resolve } = require('path')
const { defineConfig } = require('vite')

module.exports = defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                'division9/index9': resolve(__dirname, 'division9/index9.html'),
                'division9/specials_portal': resolve(__dirname, 'division9/3dtsiholidayspecial.html'),
                'division9/specials_portal_new': resolve(__dirname, 'division9/3dtsinewyearslaspecial.html'),
                'division9/brand': resolve(__dirname, 'division9/brand.html'),
                'division9/case': resolve(__dirname, 'division9/case.html'),
                'division9/certification': resolve(__dirname, 'division9/certification.html'),
                'division9/customer': resolve(__dirname, 'division9/customer.html'),
                'division9/debug': resolve(__dirname, 'division9/debug.html'),
                'division9/firmware': resolve(__dirname, 'division9/firmware.html'),
                'division9/government': resolve(__dirname, 'division9/government.html'),
                'division9/logos': resolve(__dirname, 'division9/logos.html'),
                'division9/no_specials': resolve(__dirname, 'division9/no-specials.html'),
                'division9/oncall': resolve(__dirname, 'division9/oncall.html'),
                'division9/podcast': resolve(__dirname, 'division9/podcast.html'),
                'division9/roi': resolve(__dirname, 'division9/roi.html'),
                'division9/sla': resolve(__dirname, 'division9/sla.html'),
                'division9/tech_brain': resolve(__dirname, 'division9/tech-brain.html'),
                'division9/why3d': resolve(__dirname, 'division9/why3d.html'),
                'division9/strategic_it': resolve(__dirname, 'division9/strategic-it.html'),
                'division9/enterprise_solutions': resolve(__dirname, 'division9/enterprise-solutions.html'),
                'division9/digital_transformation': resolve(__dirname, 'division9/digital-transformation.html'),
                'division9/service_blueprint': resolve(__dirname, 'division9/service-blueprint.html')
            }
        }
    }
})
