import { BoardViewClient } from "@/components/BoardViewClient";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <BoardViewClient boardId={id} />;
}
