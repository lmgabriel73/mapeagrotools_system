export interface MenuTool {
  label: string;
  detail?: string;
  subitems?: string[];
}

export interface MenuGroup {
  group: string;
  tools: MenuTool[];
}
