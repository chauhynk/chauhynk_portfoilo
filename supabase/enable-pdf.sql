-- Allow PDFs up to 50 MiB without lowering a larger limit or changing access policies.
update storage.buckets
set file_size_limit = case when file_size_limit < 52428800 then 52428800 else file_size_limit end,
    allowed_mime_types = case
      when allowed_mime_types is null or 'application/pdf' = any(allowed_mime_types)
        then allowed_mime_types
      else array_append(allowed_mime_types, 'application/pdf')
    end
where id = 'portfolio-images'
returning id, file_size_limit, allowed_mime_types;
