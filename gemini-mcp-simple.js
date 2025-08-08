#!/usr/bin/env node

/**
 * Simple Gemini MCP Server
 * Wraps the Gemini CLI for use with Claude Desktop/Code
 * Uses your existing Google OAuth authentication
 */

import { spawn } from "child_process";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

class GeminiMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: "gemini-simple",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      },
    );

    this.setupToolHandlers();
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "gemini_query",
            description:
              "Query Gemini 2.5 Pro using your authenticated Google account",
            inputSchema: {
              type: "object",
              properties: {
                prompt: {
                  type: "string",
                  description: "The prompt to send to Gemini",
                },
                model: {
                  type: "string",
                  description: "Gemini model to use (default: gemini-2.5-pro)",
                  enum: [
                    "gemini-2.5-pro",
                    "gemini-2.5-flash",
                    "gemini-2.0-flash-exp",
                  ],
                },
                include_all_files: {
                  type: "boolean",
                  description: "Include all files in context",
                  default: false,
                },
                files: {
                  type: "array",
                  items: { type: "string" },
                  description: "Specific files to include using @file syntax",
                },
              },
              required: ["prompt"],
            },
          },
          {
            name: "gemini_file_analysis",
            description: "Analyze specific files with Gemini",
            inputSchema: {
              type: "object",
              properties: {
                files: {
                  type: "array",
                  items: { type: "string" },
                  description: "File paths to analyze",
                },
                question: {
                  type: "string",
                  description: "Question about the files",
                },
              },
              required: ["files", "question"],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      if (name === "gemini_query") {
        return await this.handleGeminiQuery(args);
      } else if (name === "gemini_file_analysis") {
        return await this.handleFileAnalysis(args);
      } else {
        throw new Error(`Unknown tool: ${name}`);
      }
    });
  }

  async handleGeminiQuery(args) {
    const {
      prompt,
      model = "gemini-2.5-pro",
      include_all_files = false,
      files = [],
    } = args;

    // Build gemini command
    const geminiArgs = ["-p", prompt];

    if (model) {
      geminiArgs.push("-m", model);
    }

    if (include_all_files) {
      geminiArgs.push("-a");
    }

    // Add file references to prompt if specified
    let enhancedPrompt = prompt;
    if (files.length > 0) {
      const fileRefs = files.map((f) => `@${f}`).join(" ");
      enhancedPrompt = `${prompt} ${fileRefs}`;
      geminiArgs[geminiArgs.indexOf(prompt)] = enhancedPrompt;
    }

    try {
      const result = await this.executeGeminiCommand(geminiArgs);
      return {
        content: [
          {
            type: "text",
            text: result,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  async handleFileAnalysis(args) {
    const { files, question } = args;
    const fileRefs = files.map((f) => `@${f}`).join(" ");
    const prompt = `${question} ${fileRefs}`;

    return await this.handleGeminiQuery({ prompt });
  }

  executeGeminiCommand(args) {
    return new Promise((resolve, reject) => {
      const child = spawn("gemini", args, {
        stdio: ["pipe", "pipe", "pipe"],
        shell: true,
      });

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      child.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      child.on("close", (code) => {
        if (code === 0) {
          // Clean up the output by removing log messages
          const cleanOutput = stdout
            .replace(/Loaded cached credentials\.\n/g, "")
            .replace(/\[ERROR\].*\n/g, "")
            .trim();
          resolve(cleanOutput || "No response from Gemini");
        } else {
          reject(new Error(`Gemini CLI failed with code ${code}: ${stderr}`));
        }
      });
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Gemini MCP Server running");
  }
}

const server = new GeminiMCPServer();
server.run().catch(console.error);
