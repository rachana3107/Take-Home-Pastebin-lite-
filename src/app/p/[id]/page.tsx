import { notFound } from 'next/navigation';
import { FetchPasteResponse } from '@/lib/types';

interface PageProps {
  params: { id: string };
}

async function getPasteData(id: string): Promise<FetchPasteResponse | null> {
  try {
    const res = await fetch(`/api/pastes/${id}`, {
      cache: 'no-store', // Ensure fresh data
    });
    if (!res.ok) {
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching paste:', error);
    return null;
  }
}

export default async function PastePage({ params }: PageProps) {
  const { id } = await params;
  const paste = await getPasteData(id);

  if (!paste) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-4">Paste</h1>
        <div className="mb-4">
          <p><strong>Remaining Views:</strong> {paste.remaining_views ?? 'Unlimited'}</p>
          <p><strong>Expires At:</strong> {paste.expires_at ?? 'Never'}</p>
        </div>
        <pre className="bg-gray-50 p-4 rounded border overflow-x-auto whitespace-pre-wrap">
          {paste.content}
        </pre>
      </div>
    </div>
  );
}
