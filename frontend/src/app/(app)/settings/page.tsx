"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { useToast } from "@/components/ui/toast";

export default function SettingsPage() {
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage organization profile, tax metadata, and frontend API connection details."
        breadcrumbs={[{ label: "Operations" }, { label: "Settings" }]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Organization Profile</CardTitle>
            <CardDescription>Displayed on purchase orders and GST invoice previews.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                toast({
                  title: "Settings saved (preview)",
                  description: "Connect backend settings endpoint to persist changes.",
                  variant: "info",
                });
              }}
            >
              <FormField label="Organization name" htmlFor="orgName">
                <Input id="orgName" defaultValue="Meridian Supply Co." />
              </FormField>
              <FormField label="GSTIN" htmlFor="gstin">
                <Input id="gstin" defaultValue="29AAACM1234F1Z2" />
              </FormField>
              <FormField label="Default currency" htmlFor="currency">
                <Input id="currency" defaultValue="INR (₹)" disabled />
              </FormField>
              <Button type="submit">Save Changes</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Backend API Configuration</CardTitle>
            <CardDescription>
              Read-only reference of frontend environment settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="NEXT_PUBLIC_API_BASE_URL" htmlFor="apiBase" hint="Configured via frontend/.env.local">
              <Input
                id="apiBase"
                value={process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1"}
                readOnly
              />
            </FormField>
            <FormField label="Data mode" htmlFor="mockMode">
              <Input
                id="mockMode"
                value={
                  process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false"
                    ? "Mock preview mode enabled"
                    : "Connected to backend API"
                }
                readOnly
              />
            </FormField>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
