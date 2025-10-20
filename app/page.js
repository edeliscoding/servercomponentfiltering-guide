// app/page.jsx
import { supabase } from './lib/supabaseClient';
import FilterBar from './components/FilterBar';
import Link from 'next/link';

export const dynamic = 'force-dynamic'; // ensures it re-renders on query changes

export default async function Page({ searchParams }) {
  const {
    search,
    category,
    type,
    experience,
    minSalary,
    maxSalary,
    tags,
    sort,
    page = 1,
  } = searchParams;

  const limit = 5;
  const offset = (Number(page) - 1) * limit;

  // Build the Supabase query
  let query = supabase.from('jobs').select('*', { count: 'exact' });

  if (search) query = query.ilike('title', `%${search}%`);
  if (category) query = query.eq('category', category);
  if (type) query = query.eq('type', type);
  if (experience) query = query.eq('experience', experience);
  if (minSalary) query = query.gte('salary', Number(minSalary));
  if (maxSalary) query = query.lte('salary', Number(maxSalary));
  if (tags) {
    // tags can be comma-separated in URL (e.g. ?tags=React,Next.js)
    const tagArray = tags.split(',');
    query = query.contains('tags', tagArray);
  }

  if (sort === 'salary_asc') query = query.order('salary', { ascending: true });
  else if (sort === 'salary_desc') query = query.order('salary', { ascending: false });
  else query = query.order('created_at', { ascending: false });

  const { data: jobs, count, error } = await query.range(offset, offset + limit - 1);

  if (error) console.error(error);

  const totalPages = Math.ceil((count || 0) / limit);

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Server Component Job Filters</h1>

      {/* Filters */}
      <FilterBar currentParams={searchParams} />

      {/* Job list */}
      <div className="grid gap-4 mt-6">
        {jobs?.length ? (
          jobs.map((job) => (
            <div key={job.id} className="border p-4 rounded">
              <h2 className="font-semibold">{job.title}</h2>
              <p>{job.category} • {job.type}</p>
              <p>${job.salary} • {job.experience}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {job.tags?.map((t) => (
                  <span key={t} className="text-xs bg-gray-100 px-2 py-1 rounded">{t}</span>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No results found.</p>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-between mt-6">
     <Link
  href={{
    pathname: '/',
    query: {
      ...Object.fromEntries(Object.entries(searchParams || {})),
      page: Math.max(1, Number(page) - 1),
    },
  }}
  className={`border px-4 py-2 rounded ${page <= 1 ? 'opacity-50 pointer-events-none' : ''}`}
>
  Prev
</Link>
        <span>Page {page} of {totalPages}</span>
        <Link
          href={{
            pathname: '/',
            query: {...Object.fromEntries(Object.entries(searchParams || {})),
           page: Math.min(totalPages, Number(page) + 1),
          },
        }}
          className={`border px-4 py-2 rounded ${page >= totalPages ? 'opacity-50 pointer-events-none' : ''}`}
        >
          Next
        </Link>
      </div>
    </main>
  );
}
