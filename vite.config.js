const { resolve } = require('path')
const { defineConfig } = require('vite')

module.exports = defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                service_dashboard: resolve(__dirname, 'division9/index.html'),
                specials_portal: resolve(__dirname, 'division9/3dtsiholidayspecial.html'),
                specials_portal_new: resolve(__dirname, 'division9/3dtsinewyearslaspecial.html'),
                brand: resolve(__dirname, 'division9/brand.html'),
                case: resolve(__dirname, 'division9/case.html'),
                certification: resolve(__dirname, 'division9/certification.html'),
                customer: resolve(__dirname, 'division9/customer.html'),
                debug: resolve(__dirname, 'division9/debug.html'),
                firmware: resolve(__dirname, 'division9/firmware.html'),
                government: resolve(__dirname, 'division9/government.html'),
                logos: resolve(__dirname, 'division9/logos.html'),
                no_specials: resolve(__dirname, 'division9/no-specials.html'),
                oncall: resolve(__dirname, 'division9/oncall.html'),
                podcast: resolve(__dirname, 'division9/podcast.html'),
                roi: resolve(__dirname, 'division9/roi.html'),
                sla: resolve(__dirname, 'division9/sla.html'),
                tech_brain: resolve(__dirname, 'division9/tech-brain.html'),
                why3d: resolve(__dirname, 'division9/why3d.html')
            }
        }
    }
})
