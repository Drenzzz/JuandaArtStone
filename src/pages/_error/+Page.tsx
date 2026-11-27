import { cn } from "cn";
import { usePageContext } from "vike-react/usePageContext";
import { buttonVariants } from "../../components/ui/button";
import { t } from "../../lib/messages/id";

export default function Page() {
  const { is404 } = usePageContext();
  return (
    <div className="mx-auto flex min-h-[75dvh] max-w-3xl flex-col items-start justify-center px-4 py-24 md:px-8">
      <h1 className="font-serif text-4xl font-bold tracking-tight md:text-6xl">
        {is404 ? t("error.notFoundTitle") : t("error.serverErrorTitle")}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/80">
        {is404 ? t("error.notFoundDescription") : t("error.serverErrorDescription")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href="/catalog"
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "min-h-11 rounded-none px-6")}
        >
          {t("common.viewCatalog")}
        </a>
        <a
          href="/"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "min-h-11 rounded-none px-6")}
        >
          {t("common.backToHome")}
        </a>
      </div>
    </div>
  );
}
