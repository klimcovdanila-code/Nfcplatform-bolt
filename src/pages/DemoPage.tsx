import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, Pencil, ShieldCheck } from 'lucide-react';
import { PublicPage } from '@/components/PublicPage';
import { demoVenues } from '@/demo';
import type { Venue } from '@/types';

export function DemoPage() {
  const [venue, setVenue] = useState<Venue>(() => structuredClone(demoVenues[0]));
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const demoNotice = useMemo(() => 'Демо-режим: изменения видны только здесь. Заведение, NFC-ссылка и публикация не создаются.', []);

  return (
    <main className="min-h-screen bg-ink-50">
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-sm font-semibold text-ink-600 hover:text-ink-900"><ArrowLeft size={16} className="mr-1 inline" />На главную</Link>
          <Link to="/account" className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white">Войти в кабинет</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:py-10">
        <section className="rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
          <div className="flex items-center gap-2 text-primary-300"><ShieldCheck size={18}/><span className="text-xs font-bold uppercase tracking-wide">Безопасное демо</span></div>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Попробуйте редактор NFC-страницы</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">{demoNotice}</p>
        </section>
        <div className="flex gap-2">
          <button onClick={() => setTab('edit')} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${tab === 'edit' ? 'bg-ink-900 text-white' : 'border border-ink-200 bg-white text-ink-600'}`}><Pencil size={15}/>Редактор</button>
          <button onClick={() => setTab('preview')} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${tab === 'preview' ? 'bg-ink-900 text-white' : 'border border-ink-200 bg-white text-ink-600'}`}><Eye size={15}/>Предпросмотр</button>
        </div>
        {tab === 'edit' ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
            <section className="space-y-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
              <h2 className="font-extrabold">Основная информация</h2>
              <label className="block space-y-1.5 text-sm font-medium text-ink-700">Название заведения<input value={venue.branding.name} onChange={e => setVenue(v => ({...v, branding:{...v.branding,name:e.target.value}}))} className="w-full rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-primary-500"/></label>
              <label className="block space-y-1.5 text-sm font-medium text-ink-700">Короткое описание<textarea value={venue.branding.description} onChange={e => setVenue(v => ({...v, branding:{...v.branding,description:e.target.value}}))} rows={3} className="w-full rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-primary-500"/></label>
              <label className="block space-y-1.5 text-sm font-medium text-ink-700">Телефон<input value={venue.contacts.phone} onChange={e => setVenue(v => ({...v, contacts:{...v.contacts,phone:e.target.value}}))} className="w-full rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-primary-500"/></label>
              <label className="block space-y-1.5 text-sm font-medium text-ink-700">Адрес<input value={venue.contacts.address} onChange={e => setVenue(v => ({...v, contacts:{...v.contacts,address:e.target.value}}))} className="w-full rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-primary-500"/></label>
              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">{demoNotice}</p>
            </section>
            <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card"><p className="mb-3 text-sm font-bold">Предпросмотр страницы</p><div className="max-h-[720px] overflow-y-auto rounded-xl border border-ink-100"><PublicPage venue={venue}/></div></div>
          </div>
        ) : (
          <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card"><PublicPage venue={venue}/></div>
        )}
      </div>
    </main>
  );
}
