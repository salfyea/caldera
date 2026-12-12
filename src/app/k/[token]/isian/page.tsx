import { IsianHalaman } from "./IsianHalaman";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <IsianHalaman token={token} />;
}
