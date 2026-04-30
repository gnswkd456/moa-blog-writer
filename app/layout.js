import './globals.css';

export const metadata = {
  title: 'MOA Blog Writer - AI 네이버 블로그 생성기',
  description: 'AI가 SEO 최적화된 네이버 블로그 글을 자동으로 작성해드립니다.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
