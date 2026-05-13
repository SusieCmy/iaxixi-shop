import {
  CellSpanModule,
  ClientSideRowModelModule,
  ModuleRegistry,
  TextEditorModule,
  ValidationModule,
} from "ag-grid-community";

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  CellSpanModule,
  TextEditorModule,
  ...(import.meta.env.DEV ? [ValidationModule] : []),
]);
