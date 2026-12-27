import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MOCK_CATEGORIES } from "@/mock-data/products";

export default function CategoriesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize your catalog into structured product groups for reporting and stock counts."
        breadcrumbs={[{ label: "Setup" }, { label: "Categories" }]}
        actions={
          <PendingApiActionButton
            label="Add Category"
            dialogTitle="Create Product Category"
            description="Category creation requires the backend catalog API."
            endpointContract="POST /api/v1/categories"
          />
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Category Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Products</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_CATEGORIES.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-mono text-xs text-slate-600">
                  {category.code}
                </TableCell>
                <TableCell className="font-medium text-slate-900">
                  {category.name}
                </TableCell>
                <TableCell className="text-slate-500 max-w-md whitespace-normal">
                  {category.description}
                </TableCell>
                <TableCell className="text-right font-medium text-slate-900">
                  {category.productCount}
                </TableCell>
                <TableCell>
                  <Badge variant="success">{category.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>
    </div>
  );
}
