# AIConsultant Pro 🚀

**AIConsultant Pro** is an AI-powered Digital Transformation Consultant tool. It acts as a virtual CTO, generating comprehensive strategic audits, roadmaps, and tech stack recommendations for companies in seconds.

Built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Google Gemini AI**.

![Project Screenshot](https://via.placeholder.com/1200x600?text=AIConsultant+Pro+Dashboard)

## ✨ Features

- **🤖 AI-Powered Analysis**: Generates Executive Summaries, Use Cases, and Roadmaps using Gemini Pro.
- **📊 Digital Maturity Scoring**: Quantitative scoring (0-100) for People, Process, Technology, and Strategy.
- **📈 Visual Analytics**: Interactive Radar Charts to visualize maturity gaps.
- **🔐 Secure Authentication**: Multi-user support with NextAuth.js (Credentials Provider).
- **📝 Rich Reporting**: Edit, Regenerate, Copy, and Export reports as PDF.
- **🎨 Futuristic UI**: Dark-mode-first aesthetic with glassmorphism and smooth animations.

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Lucide React
- **AI**: Google Generative AI SDK (@google/generative-ai)
- **Auth**: NextAuth.js v5 (Beta)
- **Charts**: Recharts
- **Validation**: Zod

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A Google Gemini API Key

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/ai-consultant-pro.git
    cd ai-consultant-pro
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env.local` file in the root directory:
    ```env
    GOOGLE_API_KEY=your_gemini_api_key_here
    AUTH_SECRET=your_random_secret_string # Run `openssl rand -base64 32` to generate
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

5.  **Login**:
    Open [http://localhost:3000](http://localhost:3000).
    - **User**: `consultant@ai.com` / `password`
    - **Manager**: `manager@ai.com` / `password`

## ⚠️ Important Notes

- **Data Persistence**: This project currently uses a local `db.json` file for simplicity.
    - **Local Dev**: Data persists as long as the file isn't deleted.
    - **Vercel/Serverless Deployment**: Data **WILL BE LOST** upon redeployment because the file system is ephemeral. For production, switch `src/lib/db.ts` to use a real database like Vercel Postgres, Supabase, or MongoDB.

## 📄 License

MIT License.
