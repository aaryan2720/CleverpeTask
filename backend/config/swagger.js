
const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
    definition: {
        openapi: '3.0.3',

        info: {
            title: 'CleverPe API Documentation',
            version: '1.0.0',
            description: `
                API documentation for the CleverPe Admin Dashboard.

                Backend: Node.js, Express.js and MongoDB.
                Authentication: JWT stored in an HTTP-only cookie.
            `
        },

        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Local development server'
            }
        ],

        components: {
            securitySchemes: {
                cookieAuth: {
                    type: 'apiKey',
                    in: 'cookie',
                    name: 'cleverpe_token',
                    description: 'JWT authentication cookie. Login first.'
                }
            }
        }
    },

    // Read API documentation comments from route files
    apis: ['./modules/**/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
