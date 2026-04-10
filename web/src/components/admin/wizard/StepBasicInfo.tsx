import React, { useState } from 'react';

const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
};

export const StepBasicInfo: React.FC<{ onNext: (data: any) => void, initialData: any }> = ({ onNext, initialData }) => {
  const parseISO = (iso: string) => {
    const d = iso ? new Date(iso) : new Date();
    const valid = iso && !isNaN(d.getTime());
    return {
      day: valid ? d.getDate().toString().padStart(2, '0') : '',
      month: valid ? (d.getMonth() + 1).toString().padStart(2, '0') : '',
      year: valid ? d.getFullYear().toString() : '',
      hours: valid ? d.getHours().toString().padStart(2, '0') : '12',
      minutes: valid ? d.getMinutes().toString().padStart(2, '0') : '00'
    };
  };

  const [data, setData] = useState({
    ...initialData,
    start_parts: parseISO(initialData.start_date),
    end_parts: parseISO(initialData.end_date)
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSplitChange = (name: 'start_parts' | 'end_parts', part: string, value: string) => {
    setData(prev => ({
      ...prev,
      [name]: { ...prev[name], [part]: value }
    }));
  };

  const toISO = (parts: any) => {
    const d = Math.min(31, Math.max(1, parseInt(parts.day) || 1));
    const m = Math.min(12, Math.max(1, parseInt(parts.month) || 1));
    const y = parseInt(parts.year) || new Date().getFullYear();
    const h = Math.min(23, Math.max(0, parseInt(parts.hours) || 0));
    const min = Math.min(59, Math.max(0, parseInt(parts.minutes) || 0));
    return new Date(y, m - 1, d, h, min).toISOString();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (data.title.length < 5) newErrors.title = 'Title must be at least 5 characters long';
    if (!/^[a-z0-9-]+$/.test(data.slug)) newErrors.slug = 'Slug must only contain lowercase letters, numbers, and hyphens';
    
    const start = toISO(data.start_parts);
    const end = toISO(data.end_parts);
    
    if (new Date(start) >= new Date(end)) {
      newErrors.dates = 'End date must be after start date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // @ts-ignore
    const newData = { ...data, [name]: value };
    
    if (name === 'title' && (!data.slug || data.slug === slugify(data.title))) {
      newData.slug = slugify(value);
    }
    
    setData(newData);
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const finalData = {
        ...data,
        start_date: toISO(data.start_parts),
        end_date: toISO(data.end_parts)
      };
      delete finalData.start_parts;
      delete finalData.end_parts;
      onNext(finalData);
    }
  };

  const DatePicker = ({ label, name }: { label: string, name: 'start_parts' | 'end_parts' }) => {
    const parts = data[name];
    const error = name === 'end_parts' ? errors.dates : null;

    const InputBox = ({ value, placeholder, part, max }: { value: string, placeholder: string, part: string, max: number }) => (
      <input
        type="text"
        maxLength={max}
        value={value}
        placeholder={placeholder}
        onChange={(e) => handleSplitChange(name, part, e.target.value.replace(/\D/g, ''))}
        className={`bg-transparent text-white font-bold text-center focus:outline-none placeholder:text-zinc-800 ${max === 4 ? 'w-12' : 'w-7'}`}
      />
    );

    return (
      <div className="space-y-2">
        <label className="text-zinc-400 text-sm font-bold">{label}</label>
        <div className={`flex items-center gap-1 bg-zinc-950 border ${error ? 'border-red-500/50' : 'border-zinc-800'} rounded-xl px-4 py-3 focus-within:border-blue-600 transition-colors`}>
          <InputBox value={parts.day} placeholder="DD" part="day" max={2} />
          <span className="text-zinc-700 font-bold">/</span>
          <InputBox value={parts.month} placeholder="MM" part="month" max={2} />
          <span className="text-zinc-700 font-bold">/</span>
          <InputBox value={parts.year} placeholder="YYYY" part="year" max={4} />
          
          <div className="w-px h-4 bg-zinc-800 mx-2" />
          
          <InputBox value={parts.hours} placeholder="HH" part="hours" max={2} />
          <span className="text-zinc-700 font-bold">:</span>
          <InputBox value={parts.minutes} placeholder="MM" part="minutes" max={2} />
        </div>
        {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight">{error}</p>}
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-zinc-400 text-sm font-bold">Competition Title</label>
          <input
            type="text"
            name="title"
            value={data.title}
            onChange={handleChange}
            className={`w-full bg-zinc-950 border ${errors.title ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-800 focus:border-blue-600'} rounded-xl px-4 py-3 placeholder:text-zinc-700 focus:outline-none transition-colors`}
            placeholder="Enter competition title"
            required
          />
          {errors.title && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight">{errors.title}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-zinc-400 text-sm font-bold">Slug</label>
          <input
            type="text"
            name="slug"
            value={data.slug}
            onChange={handleChange}
            className={`w-full bg-zinc-950 border ${errors.slug ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-800 focus:border-blue-600'} rounded-xl px-4 py-3 text-zinc-500 font-mono text-sm focus:outline-none transition-colors`}
            placeholder="auto-generated-slug"
            required
          />
          {errors.slug && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight">{errors.slug}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-zinc-400 text-sm font-bold">Short Description</label>
        <textarea
          name="short_description"
          value={data.short_description}
          onChange={handleChange}
          rows={3}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 placeholder:text-zinc-700 focus:outline-none focus:border-blue-600 transition-colors"
          placeholder="A brief overview of the contest (max 200 chars)"
          maxLength={200}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DatePicker label="Start Date" name="start_parts" />
        <DatePicker label="End Date" name="end_parts" />
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          className="px-10 py-3 rounded-2xl font-bold bg-white text-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl shadow-white/5"
        >
          Save & Continue
        </button>
      </div>
    </form>
  );
};
