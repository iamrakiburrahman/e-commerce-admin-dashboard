import ImageCrud from './ImageCrud';
export default function Banners() {
  return <ImageCrud title="Banners" subtitle="Home screen promotional banners" queryKey="banners" listUrl="/admin/banner"
    createUrl="/admin/banner" itemUrl={(id) => `/admin/banner/${id}`} />;
}
