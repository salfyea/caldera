import { ToaHalaman } from "./ToaHalaman";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ToaHalaman token={token} />;
}
