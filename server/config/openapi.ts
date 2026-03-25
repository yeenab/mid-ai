export const openAPISpec = {
  openapi: "3.0.0",
  info: {
    title: "Papier-AI API",
    description: "AI-powered file processing and analysis API",
    version: "0.0.1",
    contact: {
      name: "Papier-AI Team",
      url: "http://localhost:5000",
    },
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Development server",
    },
  ],
  tags: [
    {
      name: "Health",
      description: "API health and status",
    },
    {
      name: "Files",
      description: "File processing and upload endpoints",
    },
    {
      name: "User",
      description: "User profile and authentication endpoints",
    },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        description: "Check if the API is running and get server status",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "Server is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    timestamp: { type: "string", format: "date-time" },
                    env: { type: "string", example: "development" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/upload": {
      post: {
        tags: ["Files"],
        summary: "Upload a file",
        description: "Upload a PDF or image file for processing",
        operationId: "uploadFile",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  pdf: {
                    type: "string",
                    format: "binary",
                    description: "File to upload (PDF, JPEG, PNG, WEBP, or GIF)",
                  },
                },
                required: ["pdf"],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "File uploaded successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    authenticated: { type: "boolean" },
                    user: {
                      type: "object",
                      properties: {
                        userId: { type: "string" },
                        sessionId: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Invalid file format",
          },
          "413": {
            description: "File too large",
          },
          "500": {
            description: "Server error",
          },
        },
      },
    },
    "/api/user/profile": {
      get: {
        tags: ["User"],
        summary: "Get user profile",
        description: "Get the current authenticated user's profile information",
        operationId: "getUserProfile",
        security: [
          {
            BearerAuth: [],
          },
        ],
        responses: {
          "200": {
            description: "User profile retrieved",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string" },
                    user: {
                      type: "object",
                      properties: {
                        userId: { type: "string" },
                        sessionId: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          "401": {
            description: "Unauthorized - authentication required",
          },
          "500": {
            description: "Server error",
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        description: "Clerk authentication token",
      },
    },
  },
};
