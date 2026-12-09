"use client";

import { CircleAlert, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContentState } from "@/components/ui/content-state";

export default function ErrorPage() {
  return (
    <Card>
      <ContentState variant="error" icon={CircleAlert} title="We couldn’t load this page" description="Try again to reconnect to your records." action={
        <Button type="button" onClick={() => window.location.reload()}><RotateCcw aria-hidden="true" data-icon="inline-start" />Try again</Button>
      } />
    </Card>
  );
}
