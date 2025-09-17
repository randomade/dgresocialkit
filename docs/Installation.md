# Installation Guide

This guide will walk you through setting up DGRE in your project and getting your first social network components running.

## Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** and **npm** or **yarn**
- **Modern web browser** (Chrome 88+, Firefox 85+, Safari 14+, Edge 88+)
- **Code editor** (VS Code recommended with TypeScript support)
- Basic knowledge of React, TypeScript, and Tailwind CSS

## Option 1: Quick Start (Recommended)

### Step 1: Create New Project

```bash
# Create project directory
mkdir my-social-network
cd my-social-network

# Initialize package.json
npm init -y
```

### Step 2: Install Dependencies

```bash
# Core dependencies
npm install react react-dom @types/react @types/react-dom typescript

# Build tools
npm install vite @vitejs/plugin-react

# UI and styling
npm install tailwindcss @tailwindcss/typography autoprefixer
npm install @heroicons/react lucide-react

# Radix UI components (used by DGRE)
npm install @radix-ui/react-avatar @radix-ui/react-dialog
npm install @radix-ui/react-dropdown-menu @radix-ui/react-toast
npm install @radix-ui/react-slot @radix-ui/react-separator
npm install @radix-ui/react-select @radix-ui/react-checkbox

# Additional utilities
npm install class-variance-authority clsx tailwind-merge
npm install date-fns framer-motion
```

### Step 3: Project Structure

Create the following directory structure:

```
my-social-network/
├── public/
├── src/
│   ├── components/
│   │   ├── ui/           # Base UI components
│   │   └── dgre/         # DGRE social components
│   ├── pages/
│   ├── lib/
│   ├── styles/
│   └── types/
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── index.html
```

### Step 4: Configuration Files

#### vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

#### tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border) / <alpha-value>)",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
}
```

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Step 5: CSS Setup

#### src/styles/globals.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 84% 4.9%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 94.1%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### Step 6: Copy DGRE Components

1. Copy all component files from the DGRE library to your `src/components/` directory
2. Copy the examples to understand usage patterns
3. Update import paths to match your project structure

### Step 7: Basic App Setup

#### src/main.tsx
```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

#### src/App.tsx
```typescript
import { useState } from 'react'
import NavigationHeader from './components/NavigationHeader'
import SidebarNavigation from './components/SidebarNavigation'
import PostCard from './components/PostCard'

function App() {
  const [activeSection, setActiveSection] = useState('home')

  return (
    <div className="flex h-screen bg-background">
      <SidebarNavigation 
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      <div className="flex-1 flex flex-col">
        <NavigationHeader />
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-2xl mx-auto">
            <PostCard post={/* your post data */} />
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
```

### Step 8: Development Server

Add scripts to your `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

Start development server:

```bash
npm run dev
```

Visit `http://localhost:5173` to see your social network!

## Option 2: Integration with Existing Project

If you already have a React project:

1. Install the required dependencies (Step 2 above)
2. Copy the DGRE components to your project
3. Update your Tailwind config with DGRE styles
4. Import and use components as needed

## Verification

After installation, you should see:

- ✅ Dark/light theme toggle working
- ✅ Responsive navigation header
- ✅ Interactive sidebar menu
- ✅ Sample post card with engagement buttons
- ✅ No console errors in browser dev tools

## Next Steps

1. **[Component Documentation](./Components.md)** - Learn how to use each component
2. **[Backend Integration](./Backend.md)** - Connect to your API
3. **[Database Setup](./Database.md)** - Set up your data layer

## Troubleshooting

If you encounter issues during installation:

1. **Node Version**: Ensure you're using Node.js 18 or higher
2. **TypeScript Errors**: Check that all `@types/*` packages are installed
3. **CSS Not Loading**: Verify Tailwind config paths include your component files
4. **Import Errors**: Check that all dependencies are installed and import paths are correct

For more detailed troubleshooting, see the [Troubleshooting Guide](./Troubleshooting.md).