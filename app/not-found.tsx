import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Sayfa bulunamadı' };

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-white text-black dark:bg-gray-900 dark:text-white">
      <p className="text-sm tracking-widest text-gray-500 dark:text-gray-400">404</p>
      <h1 className="text-2xl sm:text-3xl font-light font-serif mt-4">Sayfa bulunamadı</h1>
      <p className="mt-4 text-sm sm:text-base text-gray-600 dark:text-gray-300">
        Aradığınız sayfa kaldırılmış ya da adresi değişmiş olabilir.
      </p>
      <Link
        href="/portfolio"
        className="mt-8 px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-medium rounded-full bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 transition-colors"
      >
        Koleksiyona dön
      </Link>
    </div>
  );
}
