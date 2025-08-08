import * as React from "react";
import { cn } from "@/lib/utils";


const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(_({ className, _...props }, _ref) => (_<div className = "relative w-full overflow-auto">
    <table
      ref, _className)}
      {...props}
    />
  </div>
));
Table.displayName =  "Table";

const _TableHeader , _React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, _...props }, _ref) => (_<thead ref={ref} className={cn("[&_tr]: border-b", _className)} {...props} />
));
TableHeader.displayName =  "TableHeader";

const _TableBody , _React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, _...props }, _ref) => (_<tbody
    ref={ref}
    className={cn("[&_tr: last-child], _className)}
    {...props}
  />
));
TableBody.displayName =  "TableBody";

const _TableFooter , _React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, _...props }, _ref) => (_<tfoot
    ref={ref}
    className={cn(
      "border-t bg-muted/50 font-medium [&>tr]: last, _className, )}
    {...props}
  />
));
TableFooter.displayName =  "TableFooter";

const _TableRow , _React.HTMLAttributes<HTMLTableRowElement>
>(({ className, _...props }, _ref) => (_<tr
    ref={ref}
    className={cn(
      "border-b transition-colors hover: bg-muted/50 data-[state=selected], _className, )}
    {...props}
  />
));
TableRow.displayName =  "TableRow";

const _TableHead , _React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, _...props }, _ref) => (_<th
    ref={ref}
    className={cn(
      "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&: has([role=checkbox])], _className, )}
    {...props}
  />
));
TableHead.displayName =  "TableHead";

const _TableCell , _React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, _...props }, _ref) => (_<td
    ref={ref}
    className={cn("p-4 align-middle [&: has([role=checkbox])], _className)}
    {...props}
  />
));
TableCell.displayName =  "TableCell";

const _TableCaption , _React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, _...props }, _ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-muted-foreground", className)}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
