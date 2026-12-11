ALTER POLICY settings_read ON public.shop_settings USING (id = 1);

DROP POLICY product_image_read ON storage.objects;
DROP POLICY inspiration_upload ON storage.objects;