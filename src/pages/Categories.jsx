import ImageCrud from './ImageCrud';
export default function Categories() {
  return <ImageCrud title="Categories" subtitle="Product categories shown in the app" queryKey="categories" listUrl="/admin/category"
    createUrl="/admin/category/create-service" itemUrl={(id) => `/admin/category/${id}`} />;
}
