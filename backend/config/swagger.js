const path = require('node:path');
const swaggerJsdoc = require('swagger-jsdoc');

const modulesGlob = path
    .join(__dirname, '../modules/**/*.js')
    .replace(/\\/g, '/');

const options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'CleverPe Admin API',
            version: '1.0.0',
            description: 'REST API documentation for CleverPe Admin Dashboard (Node.js, Express.js, MongoDB, HTTP-only JWT cookie).'
        },
        servers: [
            {
                url: `http://localhost:${process.env.PORT || 5000}`,
                description: 'Local development server'
            }
        ],
        tags: [
            {
                name: 'Dashboard',
                description: 'Dashboard KPIs, analytics charts, and settlement overview endpoints'
            },
            {
                name: 'Reports & Settlements',
                description: 'Settlement calculation overview, paginated settlement records, and Excel report export'
            }
        ],
        components: {
            securitySchemes: {
                cookieAuth: {
                    type: 'apiKey',
                    in: 'cookie',
                    name: 'cleverpe_token',
                    description: 'HTTP-only JWT cookie set on POST /api/auth/login'
                }
            },
            parameters: {
                StartDateParam: {
                    in: 'query',
                    name: 'start_date',
                    required: false,
                    schema: { type: 'string', format: 'date' },
                    example: '2026-11-10',
                    description: 'Inclusive start date (YYYY-MM-DD or ISO timestamp)'
                },
                EndDateParam: {
                    in: 'query',
                    name: 'end_date',
                    required: false,
                    schema: { type: 'string', format: 'date' },
                    example: '2026-12-10',
                    description: 'Inclusive end date (YYYY-MM-DD or ISO timestamp)'
                },
                StartDateCamelParam: {
                    in: 'query',
                    name: 'startDate',
                    required: false,
                    schema: { type: 'string', format: 'date' },
                    description: 'Alias for start_date (YYYY-MM-DD or ISO timestamp)'
                },
                EndDateCamelParam: {
                    in: 'query',
                    name: 'endDate',
                    required: false,
                    schema: { type: 'string', format: 'date' },
                    description: 'Alias for end_date (YYYY-MM-DD or ISO timestamp)'
                },
                RangeParam: {
                    in: 'query',
                    name: 'range',
                    required: false,
                    schema: { type: 'string', enum: ['today', 'week', 'month'] },
                    description: 'Preset window used when start_date/end_date are omitted'
                }
            },
            schemas: {
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string' }
                    }
                }
            },
            responses: {
                BadRequestError: {
                    description: 'Invalid query parameters or date range',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' }
                        }
                    }
                },
                UnauthorizedError: {
                    description: 'Missing or invalid authentication cookie',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' }
                        }
                    }
                },
                ForbiddenError: {
                    description: 'Admin role required',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' }
                        }
                    }
                },
                ServerError: {
                    description: 'Internal server error',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' }
                        }
                    }
                }
            }
        }
    },
    apis: [modulesGlob]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
