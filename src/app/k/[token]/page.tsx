import { KadesHalaman } from "./KadesHalaman";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <KadesHalaman token={token} />;
}
