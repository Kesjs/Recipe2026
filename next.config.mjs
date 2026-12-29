/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // ✅ Formats modernes activés — Next.js sert AVIF puis WebP automatiquement
    // selon le support navigateur (Content-Type négocié via Accept header)
    formats: ["image/avif", "image/webp"],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "img.over-blog-kiwi.com",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "www.kingnature.ch",
      },
      {
        protocol: "https",
        hostname: "tarasmulticulturaltable.com",
      },
      {
        protocol: 'https',
        hostname: 'cdn.prod.website-files.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: "https",
        hostname: "www.kuehn.fr",
      },
      {
        protocol: "https",
        hostname: "www.foodandwine.com",
      },
      {
        protocol: "https",
        hostname: "www.allrecipes.com",
      },
      {
        protocol: "https",
        hostname: "lowcarbafrica.com",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
      {
        protocol: "https",
        hostname: "saveursdeoumy.com",
      },
      {
        protocol: "https",
        hostname: "**.mm.bing.net",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "slgspmthpchlplszqqdl.supabase.co",
      },
    ],

    // ✅ Tailles d'images adaptées aux breakpoints du projet
    // Évite de générer des variantes inutiles
    deviceSizes: [375, 640, 768, 1024, 1280, 1536],
    imageSizes: [16, 32, 64, 96, 128, 256, 384],
  },
};

export default nextConfig;
