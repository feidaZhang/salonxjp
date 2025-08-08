import type { NextConfig } from "next";

// Bundle analyzer - set ANALYZE=true to enable
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  // Re-enable quality checks for production
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },

  // Server external packages for Next.js 15
  serverExternalPackages: ["@supabase/supabase-js"],

  // Temporarily disable static optimization to fix build
  output: "standalone",
  trailingSlash: false,

  // Disable static exports temporarily
  distDir: ".next",

  // Aggressive performance optimization configuration
  experimental: {
    // Enable modern optimization features for smaller bundles
    optimizePackageImports: [
      "@radix-ui/react-icons",
      "lucide-react",
      "recharts",
      "@tanstack/react-query",
      "date-fns",
      "zod",
      "react-hook-form",
    ],
    // Enable CSS-in-JS optimizations (swcMinify is now default)
    optimizeCss: true,
  },

  // Enhanced Bundle optimization
  webpack: (config, { dev, isServer }) => {
    // Production optimizations
    if (!dev && !isServer) {
      // Enhanced split vendor chunks for better caching and performance
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          chunks: "all",
          minSize: 20000,
          maxSize: 200000,
          cacheGroups: {
            ...config.optimization.splitChunks?.cacheGroups,
            // Framework chunks
            react: {
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              name: "react",
              chunks: "all",
              priority: 40,
              enforce: true,
            },
            // Supabase ecosystem
            supabase: {
              test: /[\\/]node_modules[\\/](@supabase|@salonx)[\\/]/,
              name: "supabase",
              chunks: "all",
              priority: 35,
            },
            // React Query ecosystem
            reactQuery: {
              test: /[\\/]node_modules[\\/]@tanstack[\\/]/,
              name: "react-query",
              chunks: "all",
              priority: 30,
            },
            // UI component libraries
            ui: {
              test: /[\\/]node_modules[\\/](@radix-ui|class-variance-authority|clsx|tailwind-merge)[\\/]/,
              name: "ui",
              chunks: "all",
              priority: 25,
            },
            // Chart and visualization libraries
            charts: {
              test: /[\\/]node_modules[\\/](recharts|d3-*|react-window)[\\/]/,
              name: "charts",
              chunks: "all",
              priority: 20,
            },
            // Date and utility libraries
            utils: {
              test: /[\\/]node_modules[\\/](date-fns|lodash-es|validator|zod)[\\/]/,
              name: "utils",
              chunks: "all",
              priority: 15,
            },
            // Icons (separate for aggressive caching)
            icons: {
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              name: "icons",
              chunks: "all",
              priority: 10,
            },
            // Common vendor libraries
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: "vendor",
              chunks: "all",
              priority: 5,
              enforce: false,
            },
          },
        },
        // Enhanced tree shaking
        usedExports: true,
        sideEffects: false,
        // Module concatenation for better performance
        concatenateModules: true,
      };

      // Aggressive bundle optimizations
      config.optimization = {
        ...config.optimization,
        // Advanced module concatenation
        concatenateModules: true,
        // Enable tree shaking for all modules
        usedExports: true,
        sideEffects: false,
        // Minimize bundle size
        minimize: true,
        // Remove duplicate modules
        removeAvailableModules: true,
        // Remove empty chunks
        removeEmptyChunks: true,
        // Merge duplicate chunks
        mergeDuplicateChunks: true,
      };

      // Font optimization - preload Japanese fonts
      config.plugins.push(
        new (require("webpack").DefinePlugin)({
          "process.env.NEXT_PUBLIC_JAPANESE_FONTS": JSON.stringify([
            "Noto Sans JP",
            "Hiragino Sans",
            "Yu Gothic",
          ]),
        }),
      );

      // Production performance optimizations
      config.resolve.alias = {
        ...config.resolve.alias,
        // Replace heavier libraries with lighter alternatives in production
        lodash: "lodash-es",
        moment: "date-fns",
      };
    }

    // Development performance improvements
    if (dev) {
      // Faster builds in development
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          "**/node_modules/**",
          "**/.git/**",
          "**/coverage/**",
          "**/.next/**",
        ],
      };
    }

    return config;
  },

  // Compression and asset optimization
  compress: true,
  poweredByHeader: false,

  // Aggressive image optimization for Japanese salon photos
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days for better caching
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Japanese salon specific image optimization
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "salonx.jp",
        port: "",
        pathname: "/**",
      },
    ],
  },

  // Environment variables for performance monitoring
  env: {
    NEXT_PUBLIC_PERFORMANCE_MONITORING:
      process.env.NODE_ENV === "production" ? "true" : "false",
    NEXT_PUBLIC_BUNDLE_ANALYZER:
      process.env.ANALYZE === "true" ? "true" : "false",
    // CLAUDE.md: Performance and cultural compliance
    NEXT_PUBLIC_DOCKER_BUILD: "true",
    NEXT_PUBLIC_STANDALONE_BUILD: "true",
    NEXT_PUBLIC_CULTURAL_VALIDATION: "strict",
    // Performance targets
    NEXT_PUBLIC_TARGET_LOAD_TIME: "2000",
    NEXT_PUBLIC_TARGET_BUNDLE_SIZE: "200",
    NEXT_PUBLIC_JAPANESE_LOCALE: "ja-JP",
  },

  // Font optimization for Japanese characters
  async rewrites() {
    return [
      {
        source: "/fonts/:path*",
        destination: "/api/fonts/:path*",
      },
    ];
  },

  // Comprehensive headers for performance and security
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
        ],
      },
      // Aggressive caching for static assets
      {
        source: "/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Font preloading for Japanese fonts
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value:
              "<https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&display=swap>; rel=preload; as=style; crossorigin",
          },
        ],
      },
    ];
  },

  // PWA configuration for better performance
  async generateBuildId() {
    // Use git commit hash for better caching
    if (process.env.VERCEL_GIT_COMMIT_SHA) {
      return process.env.VERCEL_GIT_COMMIT_SHA;
    }
    return `build-${Date.now()}`;
  },
};

// Apply bundle analyzer if enabled
export default withBundleAnalyzer(nextConfig);
