import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'Inkwell — Article Writer & AI Summarizer',
  description: 'Write, publish, and summarize articles with AI assistance.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-ink-950 text-ink-100 antialiased min-h-screen">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#383828',
              color: '#e8e8e0',
              border: '1px solid #484838',
              borderRadius: '8px',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#f59e0b', secondary: '#383828' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#383828' },
            },
          }}
        />
      </body>
    </html>
  );
}
