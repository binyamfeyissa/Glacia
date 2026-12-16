export interface PropItem {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ComponentMeta {
  slug: string;
  name: string;
  description: string;
  category: "Buttons & Actions" | "Text & Forms" | "Showing Things" | "Navigation & Layout" | "Popups & Menus" | "Chat & AI" | "Charts";
  appleStatus: "Apple-faithful" | "Glacia extension";
  nativeStatus: "Yes" | "Web only" | "Web first";
  props: PropItem[];
  codeSnippet: string;
}

export const COMPONENTS_DATA: ComponentMeta[] = [
  {
    slug: "glass",
    name: "Glass",
    description: "The core liquid glass primitive: it pictures what lies behind it and bends that picture in WebGL2, in every browser.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "surface", type: "'panel' | 'control' | 'field' | 'overlay' | 'hint' | 'rail'", default: "'panel'", description: "The physical surface this glass is; it selects the optics profile, so a tooltip stays a thin pane and a dialog reads as a thick slab." },
      { name: "flat", type: "boolean", default: "false", description: "Turn the bend off, leaving flat frosted glass." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
      { name: "className", type: "string", description: "Additional CSS classes." },
    ],
    codeSnippet: `import { Glass } from "glacia";

export default function GlassDemo() {
  return (
    <Glass className="p-6 rounded-2xl max-w-sm">
      <p className="font-medium">Snapshot + WebGL2 refraction, in every browser.</p>
    </Glass>
  );
}`,
  },
  {
    slug: "button",
    name: "Button",
    description: "A button made of liquid glass. It swells under the pointer, grows when pressed, and pulls after a dragging pointer like gel.",
    category: "Buttons & Actions",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "material", type: "'clear' | 'tinted'", default: "'clear'", description: "Clear bends the page behind; tinted takes the button's own background colour." },
      { name: "variant", type: "'glass' | 'filled' | 'ghost'", default: "'glass'", description: "Glacia hierarchy: glass = clear, filled = tinted accent, ghost = bare until hovered." },
      { name: "size", type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: "Height 32 / 40 / 48 / 64px." },
      { name: "tint", type: "number | string", description: "Number 0-1: how much tint covers the backdrop (clear). String: a CSS colour fill/label." },
      { name: "icon", type: "ReactNode", description: "Icon beside the label; alone it makes a circle (give aria-label)." },
      { name: "iconPosition", type: "'start' | 'end'", default: "'start'", description: "Which side the icon sits on." },
      { name: "pull", type: "boolean", default: "true", description: "Hold and drag: follows the pointer, stretches, swings back." },
      { name: "asChild", type: "boolean", default: "false", description: "Render the glass on the single child element, e.g. a link." },
      { name: "destructive", type: "boolean", default: "false", description: "Tinted red, white label, for delete/undoable actions." },
      { name: "tempo", type: "'default' | 'quick'", description: "How fast a changing label/icon comes in." },
      { name: "disabled", type: "boolean", default: "false", description: "Prevents interaction and lowers opacity." },
      { name: "onClick", type: "(e) => void | Promise", description: "Return a Promise and the button stays pending until it settles." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { Button } from "glacia";

export default function ButtonDemo() {
  return (
    <div className="flex gap-3">
      <Button size="lg">Clear</Button>
      <Button size="lg" material="tinted" style={{ background: "#2563eb", color: "#fff" }}>
        Save
      </Button>
      <Button size="lg" destructive>Delete</Button>
    </div>
  );
}`,
  },
  {
    slug: "text",
    name: "Text",
    description: "Typographic styles and heading hierarchy designed for crystal clarity across light and dark glass.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "variant", type: "'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'lead' | 'large' | 'small' | 'muted' | 'code' | 'blockquote'", default: "'p'", description: "Typography scale variant." },
      { name: "as", type: "ElementType", description: "Custom underlying HTML element tag." },
    ],
    codeSnippet: `import { Text } from "glacia";

export default function TextDemo() {
  return (
    <div className="space-y-2">
      <Text variant="h2">Liquid Glass Typography</Text>
      <Text variant="lead">Crisp contrast directly over dynamic background materials.</Text>
      <Text variant="muted">Secondary descriptive content.</Text>
    </div>
  );
}`,
  },
  {
    slug: "input",
    name: "Input",
    description: "Refractive text field with clear button, focus ring illumination, and accessible states.",
    category: "Text & Forms",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [
      { name: "value", type: "string", description: "Controlled input value." },
      { name: "defaultValue", type: "string", description: "Initial value for uncontrolled usage." },
      { name: "onValueChange", type: "(val: string) => void", description: "Callback invoked on input text change." },
      { name: "icon", type: "ReactNode", description: "Leading icon displayed inside the glass box." },
      { name: "error", type: "boolean", default: "false", description: "Applies error outline." },
    ],
    codeSnippet: `import { Input } from "glacia";

export default function InputDemo() {
  return <Input placeholder="Search documents or type a command..." />;
}`,
  },
  {
    slug: "textarea",
    name: "Textarea",
    description: "Multiline expandable text entry surface housed in a responsive liquid glass container.",
    category: "Text & Forms",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [
      { name: "error", type: "boolean", default: "false", description: "Displays error highlight." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables typing." },
    ],
    codeSnippet: `import { Textarea } from "glacia";

export default function TextareaDemo() {
  return <Textarea placeholder="Leave detailed feedback or notes here..." rows={4} />;
}`,
  },
  {
    slug: "label",
    name: "Label",
    description: "Accessible caption label with proper click-targeting for associated input controls.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "htmlFor", type: "string", description: "ID of the target input element." },
    ],
    codeSnippet: `import { Label, Input } from "glacia";

export default function LabelDemo() {
  return (
    <div className="space-y-1">
      <Label htmlFor="email-input">Work Email Address</Label>
      <Input id="email-input" type="email" placeholder="name@company.com" />
    </div>
  );
}`,
  },
  {
    slug: "card",
    name: "Card",
    description: "Elevated glass panel with Header, Title, Description, Body, and Footer layout slots. In the demo, colourful vertical shapes fall top-to-bottom behind the live cards; reduced motion holds them still.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [
      { name: "variant", type: "'glass' | 'clear'", default: "'glass'", description: "Glass opacity style." },
      { name: "material", type: "'clear' | 'tinted'", default: "'clear'", description: "Clear glass bends the backdrop; tinted paints the card colour." },
      { name: "tint", type: "number", description: "How much tint covers the backdrop, 0 to 1." },
      { name: "blur", type: "number", default: "3", description: "Frost blur in px, scaled by the Frost dial." },
      { name: "live", type: "boolean", default: "false", description: "Repaint the backdrop every frame, for animated content behind the card. Works in every browser." },
      { name: "optics", type: "CardOptics", description: "Fine-tuning: bend, rim, light and shadow. Universal: the same in every browser." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from "glacia";

export default function CardDemo() {
  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Glacia Card</CardTitle>
        <CardDescription>Glass on content layer: Glacia extension over Apple HIG.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm">Content rendered with readable contrast over photo backdrops.</p>
      </CardContent>
      <CardFooter>
        <Button variant="filled" size="sm">Action</Button>
      </CardFooter>
    </Card>
  );
}`,
  },
  {
    slug: "badge",
    name: "Badge",
    description: "Compact glass pill status indicator with multiple semantic tint variants.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "variant", type: "'default' | 'secondary' | 'destructive' | 'outline'", default: "'default'", description: "Color and border appearance." },
    ],
    codeSnippet: `import { Badge } from "glacia";

export default function BadgeDemo() {
  return (
    <div className="flex gap-2">
      <Badge variant="default">Liquid Glass</Badge>
      <Badge variant="secondary">v0.6.1</Badge>
      <Badge variant="destructive">Urgent</Badge>
    </div>
  );
}`,
  },
  {
    slug: "avatar",
    name: "Avatar",
    description: "Circular user portrait with liquid glass border and fallback monogram.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "src", type: "string", description: "Image source URL." },
      { name: "alt", type: "string", description: "Image accessibility description." },
    ],
    codeSnippet: `import { Avatar, AvatarImage, AvatarFallback } from "glacia";

export default function AvatarDemo() {
  return (
    <Avatar>
      <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" alt="Avatar" />
      <AvatarFallback>JD</AvatarFallback>
    </Avatar>
  );
}`,
  },
  {
    slug: "separator",
    name: "Separator",
    description: "Optical divider line styled with subtle liquid glass edge reflection.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "orientation", type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "Layout axis of the divider." },
    ],
    codeSnippet: `import { Separator } from "glacia";

export default function SeparatorDemo() {
  return (
    <div className="space-y-4">
      <span>Top section</span>
      <Separator />
      <span>Bottom section</span>
    </div>
  );
}`,
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    description: "Glass shimmer placeholder pulse while asynchronous content loads.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web first",
    props: [],
    codeSnippet: `import { Skeleton } from "glacia";

export default function SkeletonDemo() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="w-48 h-4 rounded" />
        <Skeleton className="w-32 h-3 rounded" />
      </div>
    </div>
  );
}`,
  },
  {
    slug: "spinner",
    name: "Spinner",
    description: "Smooth rotating activity indicator ring for indeterminate loading states.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Size preset." },
    ],
    codeSnippet: `import { Spinner } from "glacia";

export default function SpinnerDemo() {
  return <Spinner size="md" />;
}`,
  },
  {
    slug: "progress",
    name: "Progress",
    description: "Determinate meter displaying percentage completion along a frosted glass track.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "value", type: "number", description: "Progress percentage between 0 and 100." },
    ],
    codeSnippet: `import { Progress } from "glacia";

export default function ProgressDemo() {
  return <Progress value={68} className="w-64" />;
}`,
  },
  {
    slug: "switch",
    name: "Switch",
    description: "iOS-style toggle switch with spring-animated lens and keyboard accessibility.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "checked", type: "boolean", description: "Controlled switch state." },
      { name: "defaultChecked", type: "boolean", default: "false", description: "Uncontrolled initial state." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "State toggle handler." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { Switch } from "glacia";

export default function SwitchDemo() {
  return <Switch aria-label="Airplane Mode" defaultChecked />;
}`,
  },
  {
    slug: "slider",
    name: "Slider",
    description: "Interactive continuous value slider with lifting lens thumb and track refraction.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "value", type: "number", description: "Controlled slider position." },
      { name: "min", type: "number", default: "0", description: "Minimum range bound." },
      { name: "max", type: "number", default: "100", description: "Maximum range bound." },
      { name: "step", type: "number", default: "1", description: "Stepping increment." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { Slider } from "glacia";

export default function SliderDemo() {
  return <Slider defaultValue={45} className="w-64" />;
}`,
  },
  {
    slug: "search-field",
    name: "Search Field",
    description: "Layered glass search: droplets, chips, completion and ranked results in one pill. Without layers, a plain search field.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "layers", type: "SearchLayer[]", description: "Layers to search (apps, files, people…), each with items or an async search." },
      { name: "label", type: "string", description: "Accessible name in layered mode." },
      { name: "placeholder", type: "string", default: "'Search'", description: "Hint text displayed inside field." },
      { name: "onAction", type: "(item, layer) => unknown", description: "Runs when a result is chosen; a promise keeps it pending." },
      { name: "onQueryChange", type: "(query: string) => void", description: "Called as the text changes." },
      { name: "defaultLayer / onLayerChange", type: "string | null", description: "Narrow the search to one layer." },
      { name: "layersAfter", type: "number", default: "2000", description: "Ms the empty field waits before layer droplets appear." },
      { name: "material / tint / blur", type: "'clear' | 'tinted' / number / number", description: "Glass look: clear bends the backdrop, tinted takes the field colour; tint and blur tune the frost." },
      { name: "value / onValueChange", type: "string / (value) => void", description: "Plain-field controlled value, as before." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { SearchField } from "glacia";

export default function SearchFieldDemo() {
  return <SearchField placeholder="Search components, tokens..." />;
}`,
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    description: "Glass selection square that illuminates with accent fill and checkmark icon.",
    category: "Text & Forms",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [
      { name: "checked", type: "boolean", description: "Controlled check status." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { Checkbox, Label } from "glacia";

export default function CheckboxDemo() {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id="terms" defaultChecked />
      <Label htmlFor="terms">Accept terms and conditions</Label>
    </div>
  );
}`,
  },
  {
    slug: "radio-group",
    name: "Radio Group",
    description: "Single-choice selection list featuring liquid glass circular indicator buttons.",
    category: "Text & Forms",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [
      { name: "defaultValue", type: "string", description: "Initial selected option value." },
    ],
    codeSnippet: `import { RadioGroup, RadioGroupItem, Label } from "glacia";

export default function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="pro">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="free" id="r-free" />
        <Label htmlFor="r-free">Free Plan</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="pro" id="r-pro" />
        <Label htmlFor="r-pro">Pro Plan</Label>
      </div>
    </RadioGroup>
  );
}`,
  },
  {
    slug: "select",
    name: "Select",
    description: "Picker control triggering a floating glass sheet menu with checkmark indicators.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "defaultValue", type: "string", description: "Initially selected item." },
    ],
    codeSnippet: `import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "glacia";

export default function SelectDemo() {
  return (
    <Select defaultValue="apple">
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Select fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="orange">Orange</SelectItem>
      </SelectContent>
    </Select>
  );
}`,
  },
  {
    slug: "tabs",
    name: "Tabs",
    description: "Reference GlassTabs: a frosted track whose selection slides as a liquid lens over the labels.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "value / defaultValue / onValueChange", type: "string", description: "Active tab, controlled or not." },
      { name: "orientation", type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "Track direction; the lens follows." },
      { name: "TabsList size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Item height: 28, 32 or 40px." },
      { name: "TabsTrigger icon", type: "ReactNode", description: "Icon before the label, inside the lens." },
      { name: "GlassTabs options", type: "{ value, label, icon?, aria-label? }[]", description: "The reference options form: no panels, radiogroup behaviour, name submits with a form." },
    ],
    codeSnippet: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "glacia";

export default function TabsDemo() {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content</TabsContent>
      <TabsContent value="analytics">Analytics content</TabsContent>
      <TabsContent value="settings">Settings content</TabsContent>
    </Tabs>
  );
}`,
  },
  {
    slug: "segmented-control",
    name: "Segmented Control",
    description: "The website bottom-navigation bar as a control: transparent glass pill, 8% frosting, stacked icon and label, sliding lens.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "items", type: "SegmentedControlItem[]", description: "Choices: value, label, optional icon (stacked above the label)." },
      { name: "value / defaultValue / onValueChange", type: "string | null", description: "Selected segment, controlled or not." },
      { name: "orientation", type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "Side by side or stacked." },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Item padding and label size." },
      { name: "iconsOnly", type: "boolean", default: "false", description: "Icons only; labels stay as aria-labels." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { SegmentedControl } from "glacia";

export default function SegmentedDemo() {
  return (
    <SegmentedControl
      aria-label="Main"
      defaultValue="home"
      iconsOnly
      items={[
        { value: "home", label: "Home", icon: <HomeIcon /> },
        { value: "components", label: "Components", icon: <ToggleIcon /> },
        { value: "templates", label: "Templates", icon: <GridIcon /> },
      ]}
    />
  );
}`,
  },
  {
    slug: "tab-bar",
    name: "Tab Bar",
    description: "Floating compact glass bar with lifting lens thumb for primary app navigation.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "items", type: "TabBarItem[]", description: "List of tab destinations with label and optional icon." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { TabBar } from "glacia";

export default function TabBarDemo() {
  return (
    <TabBar
      defaultValue="home"
      items={[
        { value: "home", label: "Home" },
        { value: "explore", label: "Explore" },
        { value: "profile", label: "Profile" },
      ]}
    />
  );
}`,
  },
  {
    slug: "accordion",
    name: "Accordion",
    description: "Stacked glass disclosure panels displaying expandable content sections.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Web first",
    props: [
      { name: "type", type: "'single' | 'multiple'", default: "'single'", description: "Whether one or multiple panels can stay open." },
    ],
    codeSnippet: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "glacia";

export default function AccordionDemo() {
  return (
    <Accordion type="single" collapsible className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>What is Glacia?</AccordionTrigger>
        <AccordionContent>A Liquid Glass UI kit with real refraction for web and iOS.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>How does the glass work in each browser?</AccordionTrigger>
        <AccordionContent>Every browser uses the same snapshot + WebGL2 engine, desktop Chrome included. Without WebGL2, CSS frost takes over — no blank boxes.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`,
  },
  {
    slug: "dialog",
    name: "Dialog",
    description: "Modal window with blur backdrop scrim, focus trapping, and centered glass dialog card.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "open", type: "boolean", description: "Controlled modal open state." },
    ],
    codeSnippet: `import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Button } from "glacia";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="filled">Open Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Liquid Glass Modal</DialogTitle>
          <DialogDescription>Floating dialog layer anchored over blurred scrim.</DialogDescription>
        </DialogHeader>
        <p className="text-sm">Manage configuration settings cleanly.</p>
        <DialogFooter>
          <Button variant="filled" size="sm">Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
  },
  {
    slug: "alert-dialog",
    name: "Alert Dialog",
    description: "Confirmation popup asking 'Are you sure?' with prominent confirm and cancel actions.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [],
    codeSnippet: `import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel, Button } from "glacia";

export default function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="glass" destructive>Delete Account</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone and will permanently remove your data.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}`,
  },
  {
    slug: "popover",
    name: "Popover",
    description: "Contextual floating glass panel anchored to a trigger with collision handling.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "sideOffset", type: "number", default: "6", description: "Distance between trigger and content in pixels." },
    ],
    codeSnippet: `import { Popover, PopoverTrigger, PopoverContent, Button } from "glacia";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="glass">Info Details</Button>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <p className="text-sm font-medium">Quick Settings</p>
        <p className="text-xs text-muted-foreground mt-1">Adjust real-time liquid glass properties.</p>
      </PopoverContent>
    </Popover>
  );
}`,
  },
  {
    slug: "dropdown-menu",
    name: "Dropdown Menu",
    description: "Floating action menu with items, keyboard navigation, separators, and destructive actions.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [],
    codeSnippet: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, Button } from "glacia";

export default function DropdownDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="glass">Options ▾</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Profile Settings</DropdownMenuItem>
        <DropdownMenuItem>Billing</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive>Sign Out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`,
  },
  {
    slug: "menu",
    name: "Menu",
    description: "iPhone-style pop-out menu from Glisse engine with spring presentation.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "items", type: "MenuEntry[]", description: "Array of menu entries." },
    ],
    codeSnippet: `import { Menu } from "glacia";

export default function MenuDemo() {
  return (
    <Menu
      aria-label="App Menu"
      items={[
        { label: "Share Document", onSelect: () => console.log("Share") },
        { label: "Copy Link", onSelect: () => console.log("Copy") },
        "separator",
        { label: "Move to Trash", destructive: true, onSelect: () => console.log("Delete") },
      ]}
    />
  );
}`,
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    description: "Floating capsule hint displayed on pointer hover with gentle delay.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "delayDuration", type: "number", default: "700", description: "Hover delay before rendering tooltip." },
    ],
    codeSnippet: `import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent, Button } from "glacia";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="glass">Hover over me</Button>
        </TooltipTrigger>
        <TooltipContent>Liquid Glass Refraction Tooltip</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}`,
  },
  {
    slug: "sonner",
    name: "Sonner",
    description: "Bottom notification toast system presenting sleek floating glass messages.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "position", type: "string", default: "'bottom-right'", description: "Screen corner or edge position." },
    ],
    codeSnippet: `import { Toaster, toast, Button } from "glacia";

export default function SonnerDemo() {
  return (
    <div>
      <Toaster position="bottom-right" />
      <Button
        variant="filled"
        onClick={() => toast("Operation Complete", { description: "Your files were saved to the cloud." })}
      >
        Show Toast
      </Button>
    </div>
  );
}`,
  },
  {
    slug: "table",
    name: "Table",
    description: "Tabular data presentation with translucent rows and subtle hover highlights.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [],
    codeSnippet: `import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "glacia";

export default function TableDemo() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-001</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell className="text-right">$250.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}`,
  },
  {
    slug: "sidebar",
    name: "Sidebar",
    description: "Floating glass sidebar curved on all four corners, with brand row, icon navigation, badges, user footer and a collapse trigger — the Admin suite pattern.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "defaultOpen", type: "boolean", default: "true", description: "Initial sidebar expanded state." },
    ],
    codeSnippet: `import { SidebarProvider, Sidebar, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "glacia";

export default function SidebarDemo() {
  return (
    <SidebarProvider>
      <SidebarTrigger />
      <Sidebar>
        <SidebarMenu>
          <SidebarMenuItem><SidebarMenuButton isActive>Home</SidebarMenuButton></SidebarMenuItem>
          <SidebarMenuItem><SidebarMenuButton>Projects</SidebarMenuButton></SidebarMenuItem>
          <SidebarMenuItem><SidebarMenuButton>Settings</SidebarMenuButton></SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>
  );
}`,
  },
  {
    slug: "scroll-area",
    name: "Scroll Area",
    description: "Scrollable viewport featuring a custom floating glass pill scrollbar thumb.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [],
    codeSnippet: `import { ScrollArea } from "glacia";

export default function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-48 w-64 rounded-xl border p-4">
      <div className="space-y-4">
        <p>Glacia provides real liquid glass refraction across all platforms.</p>
        <p>Scrollable smoothly with translucent glass thumb.</p>
        <p>Zero layout shifting.</p>
        <p>Consistent across browsers.</p>
      </div>
    </ScrollArea>
  );
}`,
  },

  {
    slug: "button-group",
    name: "Button Group",
    description: "Apple-style unified segmented button grouping for toolbars and multi-action controls.",
    category: "Buttons & Actions",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "orientation", type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "Layout axis of buttons in the group." },
      { name: "variant", type: "'segmented' | 'attached' | 'ghost'", default: "'segmented'", description: "Border and glass container styling." },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Button size in the group." },
      { name: "dials", type: "Partial<GlassDials>", description: "Editable dials for this component alone: bend, dispersion, frost (px) and rim. Unset dials inherit." },
    ],
    codeSnippet: `import { useState } from "react";
import { ButtonGroup, ButtonGroupItem } from "glacia";

export default function ButtonGroupDemo() {
  const [range, setRange] = useState("week");
  return (
    <ButtonGroup aria-label="Range">
      {["Day", "Week", "Month", "Year"].map((label) => (
        <ButtonGroupItem
          key={label}
          aria-pressed={range === label.toLowerCase()}
          onClick={() => setRange(label.toLowerCase())}
        >
          {label}
        </ButtonGroupItem>
      ))}
    </ButtonGroup>
  );
}`
  },
  {
    slug: "toggle",
    name: "Toggle",
    description: "Two-state glass button with luminous active state, inspired by Apple Control Center controls.",
    category: "Buttons & Actions",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "pressed", type: "boolean", description: "Controlled pressed state." },
      { name: "defaultPressed", type: "boolean", default: "false", description: "Uncontrolled initial pressed state." },
      { name: "onPressedChange", type: "(pressed: boolean) => void", description: "Fired when pressed state changes." },
      { name: "variant", type: "'glass' | 'outline' | 'filled'", default: "'glass'", description: "Glass visual style." }
    ],
    codeSnippet: `import { Toggle } from "glacia";

export default function ToggleDemo() {
  return (
    <Toggle defaultPressed variant="glass">
      Live Photos
    </Toggle>
  );
}`
  },
  {
    slug: "input-group",
    name: "Input Group",
    description: "Composite input with attached glass prefixes, suffixes, icons, and interactive action buttons.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Size of composite group." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables inputs and addons." }
    ],
    codeSnippet: `import { InputGroup, InputGroupAddon, Input, Button } from "glacia";

export default function InputGroupDemo() {
  return (
    <InputGroup>
      <InputGroupAddon align="leading">https://</InputGroupAddon>
      <Input placeholder="apple.com" />
      <InputGroupAddon align="trailing">
        <Button size="sm" variant="ghost">Go</Button>
      </InputGroupAddon>
    </InputGroup>
  );
}`
  },
  {
    slug: "field",
    name: "Field",
    description: "Form field container bundling label, control slot, description, and Apple system red error text.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Yes",
    props: [
      { name: "label", type: "ReactNode", description: "Primary label text." },
      { name: "required", type: "boolean", default: "false", description: "Shows required indicator." },
      { name: "description", type: "ReactNode", description: "Help text beneath input." },
      { name: "error", type: "ReactNode", description: "Error text displayed in Apple red." },
      { name: "orientation", type: "'vertical' | 'horizontal'", default: "'vertical'", description: "Stacked or inline Mac preferences layout." }
    ],
    codeSnippet: `import { Field, Input } from "glacia";

export default function FieldDemo() {
  return (
    <Field label="Apple ID" required description="Enter your iCloud account email address.">
      <Input placeholder="name@icloud.com" />
    </Field>
  );
}`
  },
  {
    slug: "form",
    name: "Form",
    description: "Accessible form container with context provider for validation handling and submission.",
    category: "Text & Forms",
    appleStatus: "Glacia extension",
    nativeStatus: "Web first",
    props: [
      { name: "disabled", type: "boolean", default: "false", description: "Disables all child inputs." }
    ],
    codeSnippet: `import { Form, Field, Input, Button } from "glacia";

export default function FormDemo() {
  return (
    <Form onSubmit={(e) => e.preventDefault()}>
      <Field label="Passkey Name">
        <Input placeholder="MacBook Pro Touch ID" />
      </Field>
      <Button type="submit" variant="filled">Register Key</Button>
    </Form>
  );
}`
  },
  {
    slug: "combobox",
    name: "Combobox",
    description: "Apple Spotlight / Safari autocomplete input with floating liquid glass dropdown list and checkmark indicator.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "options", type: "ComboboxOption[]", description: "List of items with value, label, and icon." },
      { name: "value", type: "string", description: "Controlled value." },
      { name: "placeholder", type: "string", default: "'Select option...'", description: "Placeholder string." }
    ],
    codeSnippet: `import { Combobox } from "glacia";

const OPTIONS = [
  { value: "cupertino", label: "Cupertino (Apple Park)" },
  { value: "austin", label: "Austin Campus" },
  { value: "london", label: "Battersea Power Station" }
];

export default function ComboboxDemo() {
  return <Combobox options={OPTIONS} placeholder="Select campus..." />;
}`
  },
  {
    slug: "calendar",
    name: "Calendar",
    description: "Apple iOS/macOS Calendar widget with circular selection in Apple blue and today dot.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "selected", type: "Date", description: "Selected date." },
      { name: "onSelect", type: "(date: Date) => void", description: "Date change handler." }
    ],
    codeSnippet: `import { Calendar } from "glacia";

export default function CalendarDemo() {
  return <Calendar onSelect={(d) => console.log(d)} />;
}`
  },
  {
    slug: "empty",
    name: "Empty",
    description: "Apple empty state screen featuring glass squircle icon plate, clear headline, and action button.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "title", type: "string", description: "Headline text." },
      { name: "description", type: "string", description: "Explanatory note." },
      { name: "icon", type: "ReactNode", description: "Icon inside squircle badge." },
      { name: "action", type: "ReactNode", description: "Interactive call to action." }
    ],
    codeSnippet: `import { Empty, Button } from "glacia";

export default function EmptyDemo() {
  return (
    <Empty
      icon={<span>📬</span>}
      title="No Unread Mail"
      description="All conversations in your VIP inbox have been reviewed."
      action={<Button variant="filled">Check All Mail</Button>}
    />
  );
}`
  },
  {
    slug: "item",
    name: "Item",
    description: "Apple iOS Settings and list row with leading squircle icon, titles, and trailing accessory slot.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "title", type: "ReactNode", description: "Primary title." },
      { name: "description", type: "ReactNode", description: "Secondary detail text." },
      { name: "icon", type: "ReactNode", description: "Leading icon." },
      { name: "iconTint", type: "string", description: "Background tint of icon squircle." },
      { name: "accessory", type: "ReactNode", description: "Trailing accessory element." },
      { name: "interactive", type: "boolean", default: "false", description: "Enables hover highlight and click feedback." }
    ],
    codeSnippet: `import { Item, Switch } from "glacia";
import { WifiIcon } from "./icons"; // Hugeicons

export default function ItemDemo() {
  return (
    <Item
      icon={<WifiIcon width={18} height={18} />}
      iconTint="#0088ff"
      title="Wi-Fi"
      description="Apple Park 5GHz"
      accessory={<Switch defaultChecked />}
    />
  );
}`
  },
  {
    slug: "hover-card",
    name: "Hover Card",
    description: "macOS QuickLook and Safari link preview hover card floating over liquid glass.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "align", type: "'center' | 'start' | 'end'", default: "'center'", description: "Popover alignment relative to trigger." }
    ],
    codeSnippet: `import { HoverCard, HoverCardTrigger, HoverCardContent, Avatar, AvatarFallback } from "glacia";

export default function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger className="underline cursor-pointer">@tim_cook</HoverCardTrigger>
      <HoverCardContent className="w-64 p-4 space-y-2">
        <div className="flex gap-3 items-center">
          <Avatar><AvatarFallback>TC</AvatarFallback></Avatar>
          <div>
            <p className="font-semibold text-sm">Tim Cook</p>
            <p className="text-xs opacity-70">CEO at Apple</p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}`
  },
  {
    slug: "context-menu",
    name: "Context Menu",
    description: "macOS / iOS long-press and right-click context menu with keyboard shortcuts and destructive red actions.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [],
    codeSnippet: `import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from "glacia";

export default function ContextMenuDemo() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="p-8 border border-dashed rounded-xl text-center">
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Back <ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
        <ContextMenuItem>Reload <ContextMenuShortcut>⌘R</ContextMenuShortcut></ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem destructive>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}`
  },
  {
    slug: "drawer",
    name: "Drawer",
    description: "Apple iOS modal sheet with glass pull grabber handle, rounded top squircle corners, and backdrop blur.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [],
    codeSnippet: `import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, Button } from "glacia";

export default function DrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="filled">Open Apple Sheet</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share with Nearby Devices</DrawerTitle>
          <DrawerDescription>AirDrop is active and discovering contacts.</DrawerDescription>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  );
}`
  },
  {
    slug: "sheet",
    name: "Sheet",
    description: "Apple slide-over panel sliding from right, left, top, or bottom with frosted glass elevation.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "side", type: "'top' | 'bottom' | 'left' | 'right'", default: "'right'", description: "Slide-in entry side." }
    ],
    codeSnippet: `import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, Button } from "glacia";

export default function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="glass">Open Inspector</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Properties Inspector</SheetTitle>
          <SheetDescription>Configure Liquid Glass shader parameters.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}`
  },
  {
    slug: "toast",
    name: "Toast",
    description: "Apple Dynamic Island / HUD notification pill floating at the top of the viewport with spring entrance.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "variant", type: "'default' | 'destructive' | 'success'", default: "'default'", description: "Accent styling." }
    ],
    codeSnippet: `import { ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription } from "glacia";

export default function ToastDemo() {
  return (
    <ToastProvider>
      <Toast defaultOpen>
        <div>
          <ToastTitle>AirPods Pro</ToastTitle>
          <ToastDescription>Connected · 98% Battery</ToastDescription>
        </div>
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}`
  },
  {
    slug: "breadcrumb",
    name: "Breadcrumb",
    description: "macOS Finder path bar and iOS navigation hierarchy with glass pills and chevron dividers.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [],
    codeSnippet: `import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "glacia";

export default function BreadcrumbDemo() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/">iCloud Drive</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="/documents">Documents</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Liquid Glass</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`
  },
  {
    slug: "navigation-menu",
    name: "Navigation Menu",
    description: "macOS application menu bar / top navigation with glass trigger items and animated dropdown viewport panels.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [],
    codeSnippet: `import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent } from "glacia";

export default function NavigationMenuDemo() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent className="p-4 w-48">
            <p className="text-sm font-medium">Vision Pro</p>
            <p className="text-xs opacity-70">Spatial computing glass</p>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}`
  },
  {
    slug: "pagination",
    name: "Pagination",
    description: "Apple-style pagination pills with previous/next glass chevron buttons and active state indicator.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [],
    codeSnippet: `import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from "glacia";

export default function PaginationDemo() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href="#" /></PaginationItem>
        <PaginationItem><PaginationLink href="#" isActive>1</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href="#">2</PaginationLink></PaginationItem>
        <PaginationItem><PaginationNext href="#" /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}`
  },
  {
    slug: "collapsible",
    name: "Collapsible",
    description: "Apple disclosure widget with rotating chevron and smooth expansion.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state." }
    ],
    codeSnippet: `import { Collapsible, CollapsibleTrigger, CollapsibleContent, Button } from "glacia";

export default function CollapsibleDemo() {
  return (
    <Collapsible defaultOpen className="p-4 border rounded-xl">
      <CollapsibleTrigger asChild>
        <Button variant="ghost">Developer Options</Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 text-sm opacity-80">
        WebGL2 snapshot refraction diagnostics. The same engine runs in every browser; CSS frost is the no-WebGL2 fallback.
      </CollapsibleContent>
    </Collapsible>
  );
}`
  },
  {
    slug: "data-table",
    name: "Data Table",
    description: "Apple Numbers / Finder column view interactive table with search bar, column sorting, and multi-row selection.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Web first",
    props: [
      { name: "data", type: "Record<string, any>[]", description: "Array of data records." },
      { name: "columns", type: "DataTableColumn[]", description: "Column definitions with headers and keys." },
      { name: "searchable", type: "boolean", default: "true", description: "Shows search input bar." },
      { name: "selectable", type: "boolean", default: "true", description: "Enables row select checkboxes." }
    ],
    codeSnippet: `import { DataTable } from "glacia";

const DATA = [
  { id: 1, name: "Mac Studio M4 Ultra", status: "Active", price: "$3,999" },
  { id: 2, name: "Studio Display XDR", status: "In Transit", price: "$1,599" },
  { id: 3, name: "Magic Keyboard with Touch ID", status: "Delivered", price: "$199" }
];

const COLUMNS = [
  { key: "name", header: "Device", sortable: true },
  { key: "status", header: "Status" },
  { key: "price", header: "Price", sortable: true }
];

export default function DataTableDemo() {
  return <DataTable data={DATA} columns={COLUMNS} />;
}`
  },
  {
    slug: "toggle-group",
    name: "Toggle Group",
    description: "Apple segmented toolbar or filter bar for toggling one or multiple active states with haptic spring feedback.",
    category: "Buttons & Actions",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "type", type: "'single' | 'multiple'", default: "'single'", description: "Whether one or multiple items can be selected." },
      { name: "variant", type: "'glass' | 'outline' | 'ghost'", default: "'glass'", description: "Visual glass style." },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Sizing preset." },
      { name: "value", type: "string | string[]", description: "Controlled value." },
      { name: "onValueChange", type: "(val: any) => void", description: "Value change handler." }
    ],
    codeSnippet: `import { ToggleGroup, ToggleGroupItem } from "glacia";

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup type="multiple" defaultValue={["bold", "italic"]}>
      <ToggleGroupItem value="bold">B</ToggleGroupItem>
      <ToggleGroupItem value="italic">I</ToggleGroupItem>
      <ToggleGroupItem value="underline">U</ToggleGroupItem>
    </ToggleGroup>
  );
}`
  },
  {
    slug: "input-otp",
    name: "Input OTP",
    description: "Apple ID Two-Factor Authentication SMS & Passkey 6-digit code verification entry slots with glowing focus rings.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "maxLength", type: "number", default: "6", description: "Total number of code digits." },
      { name: "value", type: "string", description: "Controlled input value." },
      { name: "onChange", type: "(val: string) => void", description: "Value update callback." },
      { name: "onComplete", type: "(val: string) => void", description: "Fires when all slots are filled." }
    ],
    codeSnippet: `import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "glacia";

export default function InputOTPDemo() {
  return (
    <InputOTP maxLength={6} onComplete={(code) => console.log(code)}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  );
}`
  },
  {
    slug: "command",
    name: "Command",
    description: "macOS Spotlight / Apple Command Palette floating quick-search window with categorized shortcut actions.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "children", type: "ReactNode", description: "Command palette items, inputs, and groups." }
    ],
    codeSnippet: `import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut } from "glacia";

export default function CommandDemo() {
  return (
    <Command>
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>Calendar<CommandShortcut>⌘1</CommandShortcut></CommandItem>
          <CommandItem>Settings<CommandShortcut>⌘,</CommandShortcut></CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}`
  },
  {
    slug: "carousel",
    name: "Carousel",
    description: "iOS Photos & App Store swipeable hero card carousel with momentum snapping and dynamic pill indicator dots.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "defaultIndex", type: "number", default: "0", description: "Initial active slide index." }
    ],
    codeSnippet: `import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, CarouselDots } from "glacia";

export default function CarouselDemo() {
  return (
    <Carousel className="max-w-md">
      <CarouselContent>
        <CarouselItem>Slide 1</CarouselItem>
        <CarouselItem>Slide 2</CarouselItem>
        <CarouselItem>Slide 3</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  );
}`
  },
  {
    slug: "kbd",
    name: "Kbd",
    description: "macOS physical keycap badge with micro-bevel depth, top highlight hairline, and SF monospaced glyphs.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Keycap dimension size." }
    ],
    codeSnippet: `import { Kbd } from "glacia";

export default function KbdDemo() {
  return (
    <div className="flex gap-2 items-center">
      <Kbd size="md">⌘</Kbd>
      <Kbd size="md">K</Kbd>
    </div>
  );
}`
  },
  {
    slug: "code-block",
    name: "Code Block",
    description: "Apple Developer documentation & Xcode code preview window with macOS traffic light controls and haptic copy button.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "code", type: "string", description: "Source code to display." },
      { name: "filename", type: "string", description: "Optional filename header." },
      { name: "language", type: "string", default: "'typescript'", description: "Programming language badge." },
      { name: "showLineNumbers", type: "boolean", default: "true", description: "Toggles line numbers." }
    ],
    codeSnippet: `import { CodeBlock } from "glacia";

export default function CodeBlockDemo() {
  return (
    <CodeBlock
      filename="App.tsx"
      language="typescript"
      code="import { Glass } from 'glacia';\\n\\nexport default function App() {\\n  return <Glass>Hello</Glass>;\\n}"
    />
  );
}`
  },
  {
    slug: "marker",
    name: "Marker",
    description: "Apple Maps teardrop pin with animated pulsing ripple, and Safari luminous text highlighter marker.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "color", type: "'blue' | 'green' | 'orange' | 'red' | 'purple'", default: "'blue'", description: "Pin marker accent color." },
      { name: "label", type: "ReactNode", description: "Floating label caption." },
      { name: "pulse", type: "boolean", default: "true", description: "Animates pulsing radar wave." }
    ],
    codeSnippet: `import { Marker, TextMarker } from "glacia";

export default function MarkerDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Marker color="blue" label="Cupertino, CA" />
      <p>Bending light across <TextMarker variant="yellow">liquid glass</TextMarker> materials.</p>
    </div>
  );
}`
  },
  {
    slug: "menubar",
    name: "Menubar",
    description: "macOS system menu bar with liquid glass dropdown surfaces, keyboard shortcuts, and nested submenus.",
    category: "Popups & Menus",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web only",
    props: [
      { name: "children", type: "ReactNode", description: "Menubar menus and triggers." }
    ],
    codeSnippet: `import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarShortcut, MenubarSeparator } from "glacia";

export default function MenubarDemo() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
          <MenubarItem>New Window <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Close Window <MenubarShortcut>⌘W</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo <MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
          <MenubarItem>Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}`
  },
  {
    slug: "message",
    name: "Message",
    description: "Apple iMessage & Apple Intelligence speech bubbles in rich system gradients or frosted liquid glass.",
    category: "Chat & AI",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "role", type: "'user' | 'assistant' | 'system'", default: "'user'", description: "Message sender role." }
    ],
    codeSnippet: `import { Message, MessageBubble, MessageAvatar, MessageContent, MessageTimestamp, MessageStatus } from "glacia";

export default function MessageDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Message role="assistant">
        <MessageAvatar fallback="AI" />
        <MessageBubble>
          <MessageContent>Designing for iOS 26 Liquid Glass.</MessageContent>
          <MessageTimestamp>9:41 AM</MessageTimestamp>
        </MessageBubble>
      </Message>
      <Message role="user">
        <MessageBubble>
          <MessageContent>The glass bends the backdrop.</MessageContent>
          <MessageTimestamp>9:42 AM <MessageStatus status="read" /></MessageTimestamp>
        </MessageBubble>
      </Message>
    </div>
  );
}`
  },
  {
    slug: "bubble",
    name: "Bubble",
    description: "A single chat bubble on its own: Liquid Glass, solid or gradient fill, curved on all four corners so a run of bubbles reads as one stack.",
    category: "Chat & AI",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "side", type: "'user' | 'assistant' | 'system'", default: "'assistant'", description: "Who the bubble belongs to; sets its side and fill." },
      { name: "variant", type: "'glass' | 'solid' | 'gradient'", default: "'glass'", description: "The material the bubble is drawn in." },
      { name: "full", type: "boolean", default: "false", description: "Grows the bubble to the full wrap width." },
      { name: "time", type: "string", description: "Timestamp shown under the bubble." },
    ],
    codeSnippet: `import { Bubble } from "glacia";

export default function BubbleDemo() {
  return (
    <div className="flex flex-col gap-2 max-w-sm">
      <Bubble side="assistant" time="9:41 AM">
        Designing for iOS 26 Liquid Glass.
      </Bubble>
      <Bubble side="user" variant="gradient" time="9:42 AM">
        The glass bends the backdrop.
      </Bubble>
    </div>
  );
}`,
  },
  {
    slug: "attachment",
    name: "Attachment",
    description: "iOS iMessage / Mail file attachment cards and pills with file icons, formatted sizes, and preview actions.",
    category: "Chat & AI",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "name", type: "string", description: "File name with extension." },
      { name: "size", type: "string", description: "Human-readable file size." },
      { name: "type", type: "'image' | 'pdf' | 'audio' | 'code' | 'file'", default: "'file'", description: "Attachment MIME kind." },
      { name: "onRemove", type: "() => void", description: "Delete button handler." }
    ],
    codeSnippet: `import { Attachment } from "glacia";

export default function AttachmentDemo() {
  return (
    <div className="flex gap-2">
      <Attachment name="Keynote.pdf" size="4.8 MB" type="pdf" onRemove={() => {}} />
      <Attachment name="VoiceMemo.m4a" size="1.2 MB" type="audio" />
    </div>
  );
}`
  },
  {
    slug: "questionnaire",
    name: "Questionnaire",
    description: "Apple Health & Fitness onboarding diagnostic step-by-step quiz with progress bar and option checkmarks.",
    category: "Chat & AI",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "currentStep", type: "number", default: "1", description: "Active step index." },
      { name: "totalSteps", type: "number", default: "3", description: "Total steps count." },
      { name: "onNext", type: "() => void", description: "Next step handler." }
    ],
    codeSnippet: `import { Questionnaire, QuestionnaireStep, QuestionnaireOption } from "glacia";

export default function QuestionnaireDemo() {
  return (
    <Questionnaire currentStep={1} totalSteps={3} onNext={() => {}}>
      <QuestionnaireStep title="Device Preference" description="Select your primary workstation">
        <QuestionnaireOption label="MacBook Pro" description="Liquid Retina XDR display" selected />
        <QuestionnaireOption label="Mac Studio" description="M4 Max or M4 Ultra power" />
      </QuestionnaireStep>
    </Questionnaire>
  );
}`
  },

  {
    slug: "color-picker",
    name: "Color Picker",
    description: "An iOS colour grid with a hex field, in glass.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "value", type: "string", description: "The selected colour as a hex string." },
      { name: "onChange", type: "(colour: string) => void", description: "Called when a swatch or hex is committed." }
    ],
    codeSnippet: `import { ColorPicker } from "glacia";
import { useState } from "react";

export default function ColorPickerDemo() {
  const [colour, setColour] = useState("#007AFF");
  return <ColorPicker value={colour} onChange={setColour} />;
}`
  },
  {
    slug: "list",
    name: "List",
    description: "An iOS grouped list, like Settings or Mail: glass rows with leading icons and trailing detail.",
    category: "Showing Things",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "header", type: "string", description: "Section caption above the rows." },
      { name: "ListItem.leading", type: "ReactNode", description: "Icon or avatar at the start of a row." },
      { name: "ListItem.leadingTint", type: "string", description: "Coloured squircle behind the leading icon, iOS Settings style." },
      { name: "ListItem.trailing", type: "ReactNode", description: "Detail shown at the end of a row." },
      { name: "ListItem.chevron", type: "boolean", description: "Shows a disclosure chevron." },
      { name: "ListItem.onPress", type: "() => void", description: "Makes the row a button." }
    ],
    codeSnippet: `import { List, ListItem } from "glacia";
import { WifiIcon, BluetoothIcon, LockIcon } from "./icons"; // Hugeicons

export default function ListDemo() {
  return (
    <List header="Settings">
      <ListItem leading={<WifiIcon width={18} height={18} />} leadingTint="#0088ff" chevron>Wi-Fi</ListItem>
      <ListItem leading={<BluetoothIcon width={18} height={18} />} leadingTint="#007aff" trailing="On" chevron>Bluetooth</ListItem>
      <ListItem leading={<LockIcon width={18} height={18} />} leadingTint="#007aff" trailing="4" chevron>Privacy</ListItem>
    </List>
  );
}`
  },
  {
    slug: "page-control",
    name: "Page Control",
    description: "The iOS row of page dots. The active dot fills and widens, and tapping one changes page.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "count", type: "number", description: "How many dots to show." },
      { name: "index", type: "number", description: "The active dot, 0-based." },
      { name: "onChange", type: "(index: number) => void", description: "Called when a dot is tapped." },
      { name: "tint", type: "string", description: "Colour for the active dot." },
      { name: "hidesForSinglePage", type: "boolean", default: "true", description: "Hide when there is only one page." }
    ],
    codeSnippet: `import { PageControl } from "glacia";
import { useState } from "react";

export default function PageControlDemo() {
  const [page, setPage] = useState(0);
  return <PageControl count={5} index={page} onChange={setPage} />;
}`
  },
  {
    slug: "popup-button",
    name: "Pop-up Button",
    description: "A glass button that opens a small menu of choices above it, like an iOS pop-up button.",
    category: "Buttons & Actions",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "label", type: "string", description: "The text shown on the button." },
      { name: "items", type: "{ label: string; onPress: () => void }[]", description: "The menu choices." },
      { name: "disabled", type: "boolean", description: "Disables the button." }
    ],
    codeSnippet: `import { PopupButton } from "glacia";

export default function PopupButtonDemo() {
  return (
    <PopupButton
      label="Sort by"
      items={[
        { label: "Name", onPress: () => {} },
        { label: "Date", onPress: () => {} },
        { label: "Size", onPress: () => {} },
      ]}
    />
  );
}`
  },
  {
    slug: "stepper",
    name: "Stepper",
    description: "An iOS stepper: a − and + pair in glass that increments and decrements a value.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "value", type: "number", description: "Current value." },
      { name: "onValueChange", type: "(value: number) => void", description: "Called with the new value." },
      { name: "min", type: "number", default: "0", description: "Smallest allowed value." },
      { name: "max", type: "number", default: "100", description: "Largest allowed value." },
      { name: "step", type: "number", default: "1", description: "Amount changed per tap." },
      { name: "disabled", type: "boolean", description: "Disables both buttons." }
    ],
    codeSnippet: `import { Stepper } from "glacia";
import { useState } from "react";

export default function StepperDemo() {
  const [count, setCount] = useState(1);
  return <Stepper value={count} onValueChange={setCount} min={0} max={10} />;
}`
  },
  {
    slug: "time-picker",
    name: "Time Picker",
    description: "An iOS time picker: hour, minute and AM/PM columns that scroll, ringed in glass.",
    category: "Text & Forms",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "value", type: "string", description: "The time, as 'h:MM AM' or 'HH:MM'." },
      { name: "onChange", type: "(time: string) => void", description: "Called when a column settles." },
      { name: "twelveHour", type: "boolean", default: "true", description: "Show AM/PM instead of 24 hours." }
    ],
    codeSnippet: `import { TimePicker } from "glacia";
import { useState } from "react";

export default function TimePickerDemo() {
  const [time, setTime] = useState("9:41 AM");
  return <TimePicker value={time} onChange={setTime} />;
}`
  },
  {
    slug: "toolbar",
    name: "Toolbar",
    description: "An iOS toolbar: a glass rail of icon buttons that sits above the tab bar.",
    category: "Navigation & Layout",
    appleStatus: "Apple-faithful",
    nativeStatus: "Web first",
    props: [
      { name: "items", type: "ToolbarItem[]", description: "Each has icon, label, onPress, and optional active / disabled." },
      { name: "aria-label", type: "string", description: "Accessible name for the toolbar." }
    ],
    codeSnippet: `import { Toolbar } from "glacia";

export default function ToolbarDemo() {
  return (
    <Toolbar
      aria-label="Editing"
      items={[
        { icon: "↶", label: "Undo", onPress: () => {} },
        { icon: "↷", label: "Redo", onPress: () => {} },
        { icon: "B", label: "Bold", onPress: () => {}, active: true },
        { icon: "⤴", label: "Share", onPress: () => {} },
      ]}
    />
  );
}`
  },
  {
    slug: "line-chart",
    name: "Line Chart",
    description: "Animated line chart with gradient, dotted and glowing variants, clickable legend and zoom brush. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilLineChart, type ChartConfig } from "glacia";


const data = [
  { month: "January", desktop: 342, mobile: 184 },
  { month: "February", desktop: 876, mobile: 491 },
  { month: "March", desktop: 512, mobile: 290 },
  { month: "April", desktop: 629, mobile: 391 },
  { month: "May", desktop: 458, mobile: 309 },
  { month: "June", desktop: 781, mobile: 449 },
  { month: "July", desktop: 394, mobile: 234 },
  { month: "August", desktop: 925, mobile: 557 },
  { month: "September", desktop: 647, mobile: 367 },
  { month: "October", desktop: 532, mobile: 357 },
  { month: "November", desktop: 803, mobile: 515 },
  { month: "December", desktop: 271, mobile: 149 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["#047857"],
      dark: ["#10b981"],
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["#be123c"],
      dark: ["#f43f5e"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleLineChart() {
  return (
    <EvilLineChart
      data={data}
      config={chartConfig}
      className="h-[280px] w-full p-4"
      xDataKey="month"
    >
      <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
      <EvilLineChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
      <EvilLineChart.Legend isClickable />
      <EvilLineChart.Tooltip />
      <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
        <EvilLineChart.Dot variant="border" />
        <EvilLineChart.ActiveDot variant="colored-border" />
      </EvilLineChart.Line>
      <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
        <EvilLineChart.Dot variant="border" />
        <EvilLineChart.ActiveDot variant="colored-border" />
      </EvilLineChart.Line>
    </EvilLineChart>
  );
}`,
  },
  {
    slug: "area-chart",
    name: "Area Chart",
    description: "Animated area chart with gradient, hatched and dotted fills, stacked or expanded. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilAreaChart, type ChartConfig } from "glacia";


const data = [
  { month: "January", desktop: 342, mobile: 245 },
  { month: "February", desktop: 876, mobile: 654 },
  { month: "March", desktop: 512, mobile: 387 },
  { month: "April", desktop: 629, mobile: 521 },
  { month: "May", desktop: 458, mobile: 412 },
  { month: "June", desktop: 781, mobile: 598 },
  { month: "July", desktop: 394, mobile: 312 },
  { month: "August", desktop: 925, mobile: 743 },
  { month: "September", desktop: 647, mobile: 489 },
  { month: "October", desktop: 532, mobile: 476 },
  { month: "November", desktop: 803, mobile: 687 },
  { month: "December", desktop: 271, mobile: 198 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["#047857"],
      dark: ["#10b981"],
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["#be123c"],
      dark: ["#f43f5e"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleAreaChart() {
  return (
    <EvilAreaChart
      data={data}
      config={chartConfig}
      className="h-[280px] w-full p-4"
      stackType="stacked"
      xDataKey="month"
    >
      <EvilAreaChart.Grid />
      <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
      <EvilAreaChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
      <EvilAreaChart.Legend isClickable />
      <EvilAreaChart.Tooltip />
      <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
        <EvilAreaChart.Dot variant="border" />
        <EvilAreaChart.ActiveDot variant="colored-border" />
      </EvilAreaChart.Area>
      <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
        <EvilAreaChart.Dot variant="border" />
        <EvilAreaChart.ActiveDot variant="colored-border" />
      </EvilAreaChart.Area>
    </EvilAreaChart>
  );
}`,
  },
  {
    slug: "bar-chart",
    name: "Bar Chart",
    description: "Animated bar chart with patterned fills, stacked bars and a zoom brush. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilBarChart, type ChartConfig } from "glacia";


const data = [
  { month: "January", desktop: 342, mobile: 184 },
  { month: "February", desktop: 876, mobile: 491 },
  { month: "March", desktop: 512, mobile: 290 },
  { month: "April", desktop: 629, mobile: 391 },
  { month: "May", desktop: 458, mobile: 309 },
  { month: "June", desktop: 781, mobile: 449 },
  { month: "July", desktop: 394, mobile: 234 },
  { month: "August", desktop: 925, mobile: 557 },
  { month: "September", desktop: 647, mobile: 367 },
  { month: "October", desktop: 532, mobile: 357 },
  { month: "November", desktop: 803, mobile: 515 },
  { month: "December", desktop: 271, mobile: 149 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["#047857"],
      dark: ["#10b981"],
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["#be123c"],
      dark: ["#f43f5e"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleBarChart() {
  return (
    <EvilBarChart
      data={data}
      config={chartConfig}
      className="h-[280px] w-full p-4"
      xDataKey="month"
    >
      <EvilBarChart.Grid />
      <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
      <EvilBarChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
      <EvilBarChart.Legend isClickable />
      <EvilBarChart.Tooltip />
      <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
      <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
    </EvilBarChart>
  );
}`,
  },
  {
    slug: "composed-chart",
    name: "Composed Chart",
    description: "Bars and lines together in one animated chart. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilComposedChart, type ChartConfig } from "glacia";


const data = [
  { month: "January", revenue: 4200, profit: 1800 },
  { month: "February", revenue: 5800, profit: 2400 },
  { month: "March", revenue: 4100, profit: 1600 },
  { month: "April", revenue: 6200, profit: 2800 },
  { month: "May", revenue: 5400, profit: 2200 },
  { month: "June", revenue: 7800, profit: 3400 },
  { month: "July", revenue: 6100, profit: 2600 },
  { month: "August", revenue: 8200, profit: 3800 },
  { month: "September", revenue: 5900, profit: 2500 },
  { month: "October", revenue: 6800, profit: 3000 },
  { month: "November", revenue: 7200, profit: 3200 },
  { month: "December", revenue: 9100, profit: 4200 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    colors: {
      light: ["#3b82f6"],
      dark: ["#6A5ACD"],
    },
  },
  profit: {
    label: "Profit",
    colors: {
      light: ["#10b981"],
      dark: ["#34d399"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleComposedChart() {
  return (
    <EvilComposedChart
      className="h-[280px] w-full p-4"
      xDataKey="month"
      data={data}
      config={chartConfig}
    >
      <EvilComposedChart.Grid />
      <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
      <EvilComposedChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
      <EvilComposedChart.Legend isClickable />
      <EvilComposedChart.Tooltip />
      <EvilComposedChart.Bar dataKey="revenue" isClickable />
      <EvilComposedChart.Line dataKey="profit" isClickable>
        <EvilComposedChart.ActiveDot variant="colored-border" />
        <EvilComposedChart.Dot variant="default" />
      </EvilComposedChart.Line>
    </EvilComposedChart>
  );
}`,
  },
  {
    slug: "pie-chart",
    name: "Pie Chart",
    description: "Pie and donut chart with gradient and glow effects. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilPieChart, type ChartConfig } from "glacia";


const data = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 },
];

const chartConfig = {
  chrome: {
    label: "Chrome",
    colors: {
      light: ["#3b82f6"],
      dark: ["#60a5fa"],
    },
  },
  safari: {
    label: "Safari",
    colors: {
      light: ["#10b981"],
      dark: ["#34d399"],
    },
  },
  firefox: {
    label: "Firefox",
    colors: {
      light: ["#f59e0b"],
      dark: ["#fbbf24"],
    },
  },
  edge: {
    label: "Edge",
    colors: {
      light: ["#8b5cf6"],
      dark: ["#a78bfa"],
    },
  },
  other: {
    label: "Other",
    colors: {
      light: ["#6b7280"],
      dark: ["#9ca3af"],
    },
  },
} satisfies ChartConfig;

export function EvilExamplePieChart() {
  return (
    <EvilPieChart
      className="h-[280px] w-full p-4"
      data={data}
      dataKey="visitors"
      nameKey="browser"
      config={chartConfig}
    >
      <EvilPieChart.Legend isClickable />
      <EvilPieChart.Tooltip />
      <EvilPieChart.Pie isClickable />
    </EvilPieChart>
  );
}`,
  },
  {
    slug: "radial-chart",
    name: "Radial Chart",
    description: "Radial bar chart, full or semi-circle, with gradient colours. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilRadialChart, type ChartConfig } from "glacia";


const data = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 },
];

const chartConfig = {
  chrome: {
    label: "Chrome",
    colors: {
      light: ["#3b82f6"],
      dark: ["#60a5fa"],
    },
  },
  safari: {
    label: "Safari",
    colors: {
      light: ["#10b981"],
      dark: ["#34d399"],
    },
  },
  firefox: {
    label: "Firefox",
    colors: {
      light: ["#f59e0b"],
      dark: ["#fbbf24"],
    },
  },
  edge: {
    label: "Edge",
    colors: {
      light: ["#8b5cf6"],
      dark: ["#a78bfa"],
    },
  },
  other: {
    label: "Other",
    colors: {
      light: ["#6b7280"],
      dark: ["#9ca3af"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleRadialChart() {
  return (
    <EvilRadialChart
      className="h-[280px] w-full p-4"
      data={data}
      nameKey="browser"
      config={chartConfig}
      variant="full" // [!code highlight]
    >
      <EvilRadialChart.Legend isClickable />
      <EvilRadialChart.Tooltip />
      <EvilRadialChart.RadialBar dataKey="visitors" isClickable />
    </EvilRadialChart>
  );
}`,
  },
  {
    slug: "radar-chart",
    name: "Radar Chart",
    description: "Radar chart with filled and line variants, gradient colours and glow. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilRadarChart, type ChartConfig } from "glacia";


const data = [
  { skill: "JavaScript", desktop: 186, mobile: 80 },
  { skill: "TypeScript", desktop: 305, mobile: 200 },
  { skill: "React", desktop: 237, mobile: 120 },
  { skill: "Node.js", desktop: 173, mobile: 190 },
  { skill: "CSS", desktop: 209, mobile: 130 },
  { skill: "Python", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["#3b82f6"],
      dark: ["#60a5fa"],
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["#10b981"],
      dark: ["#34d399"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleRadarChart() {
  return (
    <EvilRadarChart data={data} config={chartConfig} className="h-[280px] w-full p-4">
      <EvilRadarChart.PolarGrid />
      <EvilRadarChart.PolarAngleAxis dataKey="skill" />
      <EvilRadarChart.Legend isClickable />
      <EvilRadarChart.Tooltip />
      <EvilRadarChart.Radar
        dataKey="desktop"
        variant="filled" // [!code highlight]
        isClickable
      >
        <EvilRadarChart.Dot variant="colored-border" />
        <EvilRadarChart.ActiveDot variant="default" />
      </EvilRadarChart.Radar>
      <EvilRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
        <EvilRadarChart.Dot variant="colored-border" />
        <EvilRadarChart.ActiveDot variant="default" />
      </EvilRadarChart.Radar>
    </EvilRadarChart>
  );
}`,
  },
  {
    slug: "sankey-chart",
    name: "Sankey Chart",
    description: "Sankey flow chart with nodes, links and gradient colours. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import { EvilSankeyChart, type ChartConfig } from "glacia";



// Marketing funnel - user acquisition to conversions
const data: SankeyData = {
  nodes: [
    { name: "Organic" },
    { name: "PaidAds" },
    { name: "Social" },
    { name: "Landing" },
    { name: "Product" },
    { name: "Cart" },
    { name: "Purchase" },
    { name: "Bounced" },
  ],
  links: [
    { source: 0, target: 3, value: 42000 },
    { source: 1, target: 3, value: 28000 },
    { source: 2, target: 3, value: 18000 },
    { source: 3, target: 4, value: 52000 },
    { source: 3, target: 7, value: 36000 },
    { source: 4, target: 5, value: 31000 },
    { source: 4, target: 7, value: 21000 },
    { source: 5, target: 6, value: 24000 },
    { source: 5, target: 7, value: 7000 },
  ],
};

const chartConfig = {
  Organic: {
    label: "Organic Search",
    colors: {
      light: ["#059669"],
      dark: ["#34d399"],
    },
  },
  PaidAds: {
    label: "Paid Ads",
    colors: {
      light: ["#dc2626"],
      dark: ["#f87171"],
    },
  },
  Social: {
    label: "Social Media",
    colors: {
      light: ["#7c3aed"],
      dark: ["#a78bfa"],
    },
  },
  Landing: {
    label: "Landing Page",
    colors: {
      light: ["#0891b2"],
      dark: ["#22d3ee"],
    },
  },
  Product: {
    label: "Product Page",
    colors: {
      light: ["#2563eb"],
      dark: ["#60a5fa"],
    },
  },
  Cart: {
    label: "Cart",
    colors: {
      light: ["#ea580c"],
      dark: ["#fb923c"],
    },
  },
  Purchase: {
    label: "Purchase",
    colors: {
      light: ["#16a34a"],
      dark: ["#4ade80"],
    },
  },
  Bounced: {
    label: "Bounced",
    colors: {
      light: ["#f43f5e"],
      dark: ["#fb7185"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleSankeyChart() {
  return (
    <EvilSankeyChart className="h-[280px] w-full p-4" data={data} config={chartConfig}>
      <EvilSankeyChart.Node isClickable>
        <EvilSankeyChart.NodeLabel position="outside" showValues />
      </EvilSankeyChart.Node>
      <EvilSankeyChart.Link variant="source" />
      <EvilSankeyChart.Tooltip />
    </EvilSankeyChart>
  );
}`,
  },
  {
    slug: "heatmap-chart",
    name: "Heatmap Chart",
    description: "GitHub-style calendar heatmap, one cell per day coloured by intensity. EvilCharts component, ported 100%.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "data", type: "object[]", description: "Rows of data; keys must match config keys." },
      { name: "config", type: "ChartConfig", description: "Label, icon and light/dark colours per series." },
      { name: "className", type: "string", description: "Size the chart here, e.g. h-[280px] w-full." },
      { name: "children", type: "ReactNode", description: "Compound parts: Grid, XAxis, Tooltip, Legend, Brush and the series." },
    ],
    codeSnippet: `"use client";

import {
  EvilHeatmapChart,
  type ChartConfig,
  type HeatmapDatum,
} from "@/components/evilcharts/charts/recharts-heatmap-chart";

// A year of daily contributions, seeded so the docs render the same picture every time.
function buildContributions(seed: number): HeatmapDatum[] {
  let state = seed;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const end = Date.UTC(2025, 11, 31);
  const data: HeatmapDatum[] = [];
  for (let i = 364; i >= 0; i--) {
    const day = new Date(end - i * 86_400_000);
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
    const active = random() < (weekend ? 0.3 : 0.8);
    if (!active) continue;
    const value = Math.round(random() * (weekend ? 6 : 14)) + 1;
    data.push({ date: day.toISOString().slice(0, 10), value });
  }
  return data;
}

const data = buildContributions(7);

const chartConfig = {
  contributions: {
    label: "Contributions",
    colors: {
      light: ["#9be9a8", "#40c463", "#30a14e", "#216e39"],
      dark: ["#0e4429", "#006d32", "#26a641", "#39d353"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleHeatmapChart() {
  return (
    <EvilHeatmapChart className="h-[280px] w-full p-4" data={data} config={chartConfig}>
      <EvilHeatmapChart.Cell dataKey="contributions" />
      <EvilHeatmapChart.MonthLabel />
      <EvilHeatmapChart.DayLabel />
      <EvilHeatmapChart.Tooltip />
      <EvilHeatmapChart.Legend />
    </EvilHeatmapChart>
  );
}`,
  },
  {
    slug: "shimmer",
    name: "Shimmer",
    description: "A shimmering placeholder that occupies the same number of lines the final text will need, so the layout does not jump when content arrives.",
    category: "Chat & AI",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "lines", type: "number", default: "3", description: "How many placeholder lines to draw." },
      { name: "label", type: "string", default: "Loading content", description: "Announced to assistive technology." },
    ],
    codeSnippet: `import { Shimmer } from "glacia";

<Shimmer lines={3} />`,
  },
  {
    slug: "plan",
    name: "Plan",
    description: "An ordered list of steps a model intends to take, each stating its own status so a running plan is legible while incomplete.",
    category: "Chat & AI",
    appleStatus: "Glacia extension",
    nativeStatus: "Yes",
    props: [
      { name: "title", type: "string", default: "Plan", description: "Heading above the steps." },
      { name: "steps", type: "PlanStep[]", description: "Steps with an id, title, optional detail and status." },
    ],
    codeSnippet: `import { Plan } from "glacia";

<Plan
  steps={[
    { id: "1", title: "Read the files", status: "done" },
    { id: "2", title: "Write the patch", status: "running" },
  ]}
/>`,
  },
  {
    slug: "icon-button",
    name: "IconButton",
    description: "Circular icon-only button with the Button's glass variants, sizes and press physics; icon and aria-label are required.",
    category: "Buttons & Actions",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "icon", type: "ReactNode", description: "The icon. Required; IconButton never has a visible label." },
      { name: "aria-label", type: "string", description: "Accessible name. Required, since there is no visible label." },
      { name: "variant", type: "'glass' | 'filled' | 'ghost'", default: "'glass'", description: "Visual hierarchy variant." },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Size preset controlling height and padding." },
      { name: "destructive", type: "boolean", default: "false", description: "Styles button with destructive tint." },
      { name: "tint", type: "string", description: "Any CSS colour. Tints a glass button's label, or a filled button's fill." },
      { name: "disabled", type: "boolean", default: "false", description: "Prevents interaction and lowers opacity." },
    ],
    codeSnippet: `import { IconButton } from "glacia";

export default function IconButtonDemo() {
  return (
    <div className="flex gap-3">
      <IconButton icon="↗" aria-label="Share" />
      <IconButton icon="✕" aria-label="Delete" variant="filled" destructive />
    </div>
  );
}`,
  },
  {
    slug: "banner",
    name: "Banner",
    description: "Inline glass banner / alert with a tinted icon plate, title, description, action and optional dismiss.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "tone", type: "'info' | 'success' | 'warning' | 'danger'", default: "'info'", description: "Accent tone; info uses --gl-fill, success --gl-on, danger --gl-destructive, warning the kit's #ff9f0a." },
      { name: "icon", type: "ReactNode", description: "Icon shown in the tinted plate. Omit for a text-only banner." },
      { name: "title", type: "string", description: "Primary headline for the banner." },
      { name: "description", type: "ReactNode", description: "Secondary description." },
      { name: "action", type: "ReactNode", description: "Optional call-to-action button or interactive elements." },
      { name: "dismissible", type: "boolean", default: "false", description: "Shows a dismiss button." },
      { name: "onDismiss", type: "() => void", description: "Called when the dismiss button is pressed." },
    ],
    codeSnippet: `import { Banner } from "glacia";

export default function BannerDemo() {
  return (
    <Banner
      tone="success"
      title="Saved"
      description="Your changes are live."
      dismissible
      onDismiss={() => {}}
    />
  );
}`,
  },
  {
    slug: "backdrop-switcher",
    name: "BackdropSwitcher",
    description: "Segmented control fixed to the three backdrops a template can sit on: dark, light and image.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "value", type: "BackdropValue | null", description: "The selected backdrop ('dark' | 'light' | 'image'), or null for none." },
      { name: "defaultValue", type: "BackdropValue | null", description: "Uncontrolled initial backdrop." },
      { name: "onValueChange", type: "(value: BackdropValue) => void", description: "Called with the newly selected backdrop." },
      { name: "items", type: "SegmentedControlItem[]", description: "Override the three backdrop options. Defaults to Dark / Light / Image. Custom items widen onValueChange to their value type." },
    ],
    codeSnippet: `import { BackdropSwitcher } from "glacia";

export default function BackdropSwitcherDemo() {
  return (
    <BackdropSwitcher
      aria-label="Backdrop"
      defaultValue="dark"
      onValueChange={(value) => console.log(value)}
    />
  );
}`,
  },
  {
    slug: "link-card",
    name: "LinkCard",
    description: "A Card that is a link: an anchor carrying the Card glass classes, composed with Card's Header, Title, Description, Content and Footer slots.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "href", type: "string", description: "Destination. Required: a card that goes nowhere is a Card, not a link." },
      { name: "variant", type: "'glass' | 'clear'", default: "'glass'", description: "Glass opacity style, as on Card." },
    ],
    codeSnippet: `import { LinkCard, CardHeader, CardTitle, CardDescription } from "glacia";

export default function LinkCardDemo() {
  return (
    <LinkCard href="/templates/admin-suite">
      <CardHeader>
        <CardTitle>Admin Suite</CardTitle>
        <CardDescription>A dashboard template.</CardDescription>
      </CardHeader>
    </LinkCard>
  );
}`,
  },
  {
    slug: "cover-plate",
    name: "CoverPlate",
    description: "Card with a media area on top and a title, description and action below, on the Card glass.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "media", type: "ReactNode", description: "Media shown flush at the top of the card: an image, video or element." },
      { name: "title", type: "string", description: "Primary headline, below the media." },
      { name: "description", type: "ReactNode", description: "Secondary description." },
      { name: "action", type: "ReactNode", description: "Optional call-to-action button or interactive elements." },
    ],
    codeSnippet: `import { CoverPlate } from "glacia";

export default function CoverPlateDemo() {
  return (
    <div className="w-full max-w-sm">
      <CoverPlate
        media={<img src="/hero/tahoe-dark.jpg" alt="Lake Tahoe at dusk" />}
        title="Tahoe"
        description="The image backdrop."
      />
    </div>
  );
}`,
  },
  {
    slug: "search-trigger",
    name: "SearchTrigger",
    description: "Glass button that opens the command palette: Command's search icon, a label and a Kbd shortcut hint, in Button sizes.",
    category: "Buttons & Actions",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "label", type: "string", default: "'Search'", description: "Label shown in the trigger." },
      { name: "shortcut", type: "string", default: "'⌘K'", description: "Keyboard hint shown in a Kbd badge." },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Button size: 'sm' (32px), 'md' (40px, default), 'lg' (48px)." },
      { name: "onClick", type: "() => void", description: "Opens the CommandDialog." },
      { name: "disabled", type: "boolean", default: "false", description: "Prevents interaction and lowers opacity." },
    ],
    codeSnippet: `import { SearchTrigger } from "glacia";

export default function SearchTriggerDemo() {
  return <SearchTrigger onClick={() => {}} />;
}`,
  },
  {
    slug: "folder-tree",
    name: "FolderTree",
    description: "Nested file-browser tree: List rows with expand/collapse chevrons, indentation per depth, and selection.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "items", type: "FolderTreeItemData[]", description: "Nested items to render." },
      { name: "selectedId", type: "string", default: "—", description: "Controlled id of the selected item." },
      { name: "defaultSelectedId", type: "string", description: "Initial selected id (uncontrolled)." },
      { name: "onSelect", type: "(id: string, item: FolderTreeItemData) => void", description: "Called when an item is selected." },
      { name: "expandedIds", type: "string[]", description: "Controlled list of expanded folder ids." },
      { name: "defaultExpandedIds", type: "string[]", description: "Initial expanded folder ids (uncontrolled)." },
      { name: "onToggle", type: "(id: string, expanded: boolean, item: FolderTreeItemData) => void", description: "Called when a folder is expanded or collapsed." },
    ],
    codeSnippet: `import { FolderTree } from "glacia";

export default function FolderTreeDemo() {
  return (
    <FolderTree
      items={[
        {
          id: "docs",
          label: "Documents",
          defaultExpanded: true,
          children: [{ id: "resume", label: "Resume.pdf" }],
        },
      ]}
      onSelect={(id) => {}}
    />
  );
}`,
  },
  {
    slug: "file-tile",
    name: "FileTile",
    description: "Compact glass tile for one file: icon plate or thumbnail, name, meta, and actions.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "icon", type: "ReactNode", description: "Leading icon, shown in the icon plate when no thumb is given." },
      { name: "thumb", type: "ReactNode", description: "Thumbnail shown above the name. Wins over `icon`." },
      { name: "name", type: "ReactNode", description: "File name." },
      { name: "meta", type: "ReactNode", description: "Secondary line under the name (size, date, kind)." },
      { name: "actions", type: "ReactNode", description: "Trailing actions. Clicks on actions do not select the tile." },
      { name: "selected", type: "boolean", default: "false", description: "Marks the tile as selected." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables selection." },
      { name: "onSelect", type: "() => void", description: "Called when the tile is tapped." },
    ],
    codeSnippet: `import { FileTile } from "glacia";

export default function FileTileDemo() {
  return (
    <FileTile
      name="Resume.pdf"
      meta="2.1 MB · Today"
      selected
      onSelect={() => {}}
    />
  );
}`,
  },
  {
    slug: "dropzone",
    name: "Dropzone",
    description: "Glass drop target: opens the file picker on tap and accepts dropped files, with a drag-over state.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "label", type: "ReactNode", description: "Primary label, e.g. \"Drop files here\"." },
      { name: "description", type: "ReactNode", description: "Secondary description, e.g. \"or click to browse\"." },
      { name: "accept", type: "string", description: "Accepted file types, passed to the file input (e.g. \"image/*\")." },
      { name: "multiple", type: "boolean", default: "false", description: "Allow picking more than one file." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables picking and dropping." },
      { name: "onFiles", type: "(files: File[]) => void", description: "Called with the picked or dropped files." },
      { name: "onDrop", type: "(files: File[]) => void", description: "Called with the dropped files (drop only, not the file picker)." },
    ],
    codeSnippet: `import { Dropzone } from "glacia";

export default function DropzoneDemo() {
  return (
    <Dropzone
      label="Drop files here"
      description="or click to browse"
      multiple
      onFiles={(files) => {}}
    />
  );
}`,
  },
  {
    slug: "kanban",
    name: "Kanban",
    description: "Kanban board: a horizontal row of glass columns holding selectable glass cards. Selection (onSelectCard / selectedCardId) applies in columns mode only; with KanbanColumn children, pass onSelect / selected to each KanbanCard directly.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "columns", type: "KanbanColumnData[]", description: "Columns to render. When omitted, render `KanbanColumn` children." },
      { name: "onSelectCard", type: "(id: string, card: KanbanCardData) => void", description: "Called when a card is selected. Columns mode only — with KanbanColumn children, pass onSelect to each KanbanCard directly." },
      { name: "selectedCardId", type: "string", description: "Controlled id of the selected card. Columns mode only — with KanbanColumn children, pass selected to each KanbanCard directly." },
    ],
    codeSnippet: `import { Kanban } from "glacia";

export default function KanbanDemo() {
  return (
    <Kanban
      columns={[
        {
          id: "todo",
          title: "To do",
          cards: [{ id: "a", title: "Design the board" }],
        },
      ]}
      onSelectCard={(id) => {}}
    />
  );
}`,
  },
  {
    slug: "gantt",
    name: "Gantt",
    description: "Gantt chart: labelled rows with bars positioned by start/end fractions, plus a stacked workload variant.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "rows", type: "GanttRowData[]", description: "Rows to render." },
      { name: "variant", type: "'timeline' | 'workload'", default: "'timeline'", description: "`timeline` puts a row's bars on one lane; `workload` stacks each bar on its own lane." },
    ],
    codeSnippet: `import { Gantt } from "glacia";

export default function GanttDemo() {
  return (
    <Gantt
      rows={[
        {
          label: "Design",
          bars: [{ label: "Research", start: 0, end: 0.25 }],
        },
      ]}
    />
  );
}`,
  },
  {
    slug: "uptime-strip",
    name: "UptimeStrip",
    description: "Segmented daily-health bar for status pages, with an overall uptime percentage.",
    category: "Charts",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "segments", type: "UptimeSegment[]", description: "One segment per day, oldest first." },
      { name: "overall", type: "number", description: "Overall uptime percentage. When omitted it is computed from the segments." },
      { name: "overallLabel", type: "string", default: "'uptime'", description: "Label shown next to the percentage." },
    ],
    codeSnippet: `import { UptimeStrip } from "glacia";

export default function UptimeStripDemo() {
  return (
    <UptimeStrip
      segments={[
        { status: "up", label: "Nov 23 — all systems normal" },
        { status: "degraded", label: "Nov 24 — elevated latency" },
        { status: "down", label: "Nov 25 — outage" },
      ]}
      overall={99.9}
    />
  );
}`,
  },
  {
    slug: "lesson-list-row",
    name: "LessonListRow",
    description: "Course lesson row: index, title and duration, with completed and locked states.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "index", type: "number", description: "Lesson number shown in the leading badge (1-based)." },
      { name: "title", type: "ReactNode", description: "Lesson title." },
      { name: "duration", type: "ReactNode", description: "Length shown as the trailing accessory, e.g. \"12:04\"." },
      { name: "completed", type: "boolean", description: "Lesson already watched — shows a check in the leading badge." },
      { name: "locked", type: "boolean", description: "Lesson not yet available — shows a lock, disables the row." },
      { name: "onSelect", type: "() => void", description: "Called when the row is tapped. Omitted for a non-interactive row." },
    ],
    codeSnippet: `import { LessonListRow } from "glacia";

export default function LessonListRowDemo() {
  return (
    <>
      <LessonListRow index={1} title="Refraction basics" duration="12:04" completed />
      <LessonListRow index={2} title="Frost and tint" duration="08:31" onSelect={() => {}} />
      <LessonListRow index={3} title="Shipping 0.6.0" duration="15:00" locked />
    </>
  );
}`,
  },
  {
    slug: "date-block",
    name: "DateBlock",
    description: "Compact glass date block: weekday, day numeral and month for calendar and event cards.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "date", type: "Date", description: "The date to show. Day numeral, month and weekday are derived from it." },
      { name: "day", type: "number | string", description: "Day numeral override, e.g. 25. Defaults to the date's day." },
      { name: "month", type: "string", description: "Month override, e.g. \"Nov\". Defaults to the date's month." },
      { name: "weekday", type: "string", description: "Weekday override, e.g. \"Tue\". Defaults to the date's weekday." },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Block size: 'sm' (compact), 'md' (default), 'lg' (large)." },
    ],
    codeSnippet: `import { DateBlock } from "glacia";

export default function DateBlockDemo() {
  return <DateBlock date={new Date(2026, 10, 25)} />;
}`,
  },
  {
    slug: "date-reel",
    name: "Date Reel",
    description: "Spinning glass reels for date and time: drag, flick, scroll or type. The band in the middle is the value.",
    category: "Text & Forms",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "mode", type: "'datetime' | 'date' | 'time'", default: "'datetime'", description: "Which reels to show." },
      { name: "value", type: "string | null", description: "Controlled ISO value, e.g. 2026-12-10T09:00." },
      { name: "defaultValue", type: "string | null", description: "Starting value when uncontrolled." },
      { name: "onValueChange", type: "(value: string | null) => void", description: "Runs when a reel comes to rest on a new entry." },
      { name: "min / max", type: "string", description: "Earliest and latest ISO values." },
      { name: "hourCycle", type: "12 | 24", description: "Clock style. Defaults to the locale's." },
      { name: "minuteStep", type: "1 | 5 | 10 | 15 | 30", default: "1", description: "Minutes between minute-reel entries." },
    ],
    codeSnippet: `import { DateReel } from "glacia";

export default function DateReelDemo() {
  return <DateReel defaultValue="2026-12-15T09:00" aria-label="Date and time" />;
}
`,
  },
  {
    slug: "timeline",
    name: "Timeline",
    description: "Vertical timeline: dot and connector line per event, with title, time and description.",
    category: "Navigation & Layout",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "items", type: "TimelineItem[]", description: "Events in order, top to bottom." },
    ],
    codeSnippet: `import { Timeline } from "glacia";

export default function TimelineDemo() {
  return (
    <Timeline
      items={[
        { title: "Order placed", time: "09:30", description: "Payment confirmed.", state: "done" },
        { title: "Shipped", time: "12:15", state: "current" },
        { title: "Delivered", time: "Tomorrow", state: "upcoming" },
      ]}
    />
  );
}`,
  },
  {
    slug: "success-state",
    name: "SuccessState",
    description: "A success confirmation with a green-tinted icon plate, title, description, and action — the Empty layout in a success tone.",
    category: "Showing Things",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "icon", type: "ReactNode", default: "—", description: "Icon or illustration displayed in the glass squircle badge." },
      { name: "title", type: "string", default: "—", description: "Primary headline confirming the success. Required." },
      { name: "description", type: "string", default: "—", description: "Secondary description explaining what happened or what comes next." },
      { name: "action", type: "ReactNode", default: "—", description: "Optional call-to-action button or interactive elements." },
    ],
    codeSnippet: `import { SuccessState, Button } from "glacia";

export default function SuccessStateDemo() {
  return (
    <div className="w-full max-w-sm">
      <SuccessState
        icon="✓"
        title="Payment sent"
        description="Your invoice was paid and the receipt is on its way."
        action={<Button>View receipt</Button>}
      />
    </div>
  );
}`,
  },
  {
    slug: "ticket-entry",
    name: "TicketEntry",
    description: "One entry in a support-ticket thread: author header with avatar, timestamp and status above the body. A full-width glass row, not a chat bubble.",
    category: "Chat & AI",
    appleStatus: "Glacia extension",
    nativeStatus: "Web only",
    props: [
      { name: "author", type: "ReactNode", default: "—", description: "Who wrote this entry (name or richer header content). Required." },
      { name: "avatar", type: "ReactNode", default: "—", description: "Avatar content (initials, icon, or image) shown before the author." },
      { name: "timestamp", type: "string", default: "—", description: "When the entry was posted, e.g. \"Tue 10:41\"." },
      { name: "status", type: "\"open\" | \"pending\" | \"resolved\" | \"closed\"", default: "\"open\"", description: "Ticket status shown as a tinted label." },
      { name: "body", type: "ReactNode", default: "—", description: "The entry body. children is used when body is not given." },
    ],
    codeSnippet: `import { TicketEntry } from "glacia";

export default function TicketEntryDemo() {
  return (
    <div className="w-full max-w-md">
      <TicketEntry
        author="Maya Chen"
        avatar="MC"
        timestamp="Tue 10:41"
        status="resolved"
      >
        Your refund has been issued — it should reach your card within 5 days.
      </TicketEntry>
    </div>
  );
}`,
  },
];
