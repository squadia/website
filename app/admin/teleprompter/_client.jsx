'use client';
import dynamic from 'next/dynamic';
const TeleprompterPage = dynamic(() => import('@/src/views/TeleprompterPage'), { ssr: false });
export default function PageClient() {
  return <TeleprompterPage />;
}
