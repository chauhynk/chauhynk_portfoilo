-- Add video MIME types to the portfolio bucket without changing its size limit or access policies.
update storage.buckets
set allowed_mime_types = array(
  select distinct mime
  from unnest(allowed_mime_types || array['video/mp4', 'video/webm']) as types(mime)
)
where id = 'portfolio-images' and allowed_mime_types is not null
returning id, allowed_mime_types;
