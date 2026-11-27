import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { SectionCards } from "../../components/section-cards";

export default function Page() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Dashboard Juanda Art Stone</CardTitle>
                <CardDescription>Overview dibangun pada Fase 7._placeholder ini menjaga build tetap hijau tanpa demo spec.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Angka dashboard (FR-A04) diimplementasikan pada Fase 7 dengan endpoint GET /api/v1/admin/stats.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
