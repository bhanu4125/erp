import { TestRunner } from "@/components/tests/test-runner";

export default function TestRunnerPage({ params }: { params: { id: string } }) {
  return <TestRunner testId={params.id} />;
}
