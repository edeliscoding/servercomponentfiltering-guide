// app/components/FilterBar.jsx
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function FilterBar({ currentParams }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState({
    search: currentParams.search || '',
    category: currentParams.category || '',
    type: currentParams.type || '',
    experience: currentParams.experience || '',
    minSalary: currentParams.minSalary || '',
    maxSalary: currentParams.maxSalary || '',
    tags: currentParams.tags ? currentParams.tags.split(',') : [],
    sort: currentParams.sort || '',
  });

  const updateUrl = (updates) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || (Array.isArray(value) && !value.length)) params.delete(key);
      else params.set(key, Array.isArray(value) ? value.join(',') : value);
    });
    router.push(`/?${params.toString()}`);
  };

  useEffect(() => {
    updateUrl(filters);
  }, [filters]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <input
        type="text"
        placeholder="Search..."
        value={filters.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        className="border p-2 rounded"
      />

      <select
        value={filters.category}
        onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        className="border p-2 rounded"
      >
        <option value="">All Categories</option>
        <option value="Engineering">Engineering</option>
        <option value="Design">Design</option>
        <option value="Marketing">Marketing</option>
      </select>

      <div>
        <label className="block text-sm font-semibold mb-1">Tags</label>
        <div className="flex flex-wrap gap-2">
          {['React', 'Next.js', 'Node.js', 'Figma', 'SEO', 'Python', 'AWS'].map((tag) => (
            <button
              key={tag}
              onClick={() => {
                const newTags = filters.tags.includes(tag)
                  ? filters.tags.filter((t) => t !== tag)
                  : [...filters.tags, tag];
                setFilters({ ...filters, tags: newTags });
              }}
              className={`px-3 py-1 rounded-full border text-sm ${
                filters.tags.includes(tag)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <select
        value={filters.sort}
        onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
        className="border p-2 rounded"
      >
        <option value="">Sort By</option>
        <option value="salary_asc">Salary Low–High</option>
        <option value="salary_desc">Salary High–Low</option>
      </select>
    </div>
  );
}
