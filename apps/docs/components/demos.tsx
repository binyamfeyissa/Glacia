"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import CloudIcon from "@hugeicons/core-free-icons/CloudIcon";
import NavigationIcon from "@hugeicons/core-free-icons/NavigationIcon";
import { useLanguage } from "./i18n";
import {
  Glass,
  Button,
  Text,
  Input,
  Textarea,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Separator,
  Skeleton,
  Spinner,
  Progress,
  Switch,
  Slider,
  SearchField,
  Checkbox,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  SegmentedControl,
  TabBar,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  Popover,
  PopoverTrigger,
  PopoverContent,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Menu,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  Toaster,
  toast,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarBrand,
  SidebarGroup,
  SidebarFooter,
  SidebarUser,
  SidebarInset,
  ScrollArea,
  ButtonGroup,
  Toggle,
  InputGroup,
  InputGroupAddon,
  Field,
  Form,
  Combobox,
  Calendar,
  Chart,
  Empty,
  Item,
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  DataTable,
  ToggleGroup,
  ToggleGroupItem,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  Kbd,
  CodeBlock,
  Marker,
  TextMarker,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarShortcut,
  Message,
  MessageBubble,
  MessageAvatar,
  MessageContent,
  MessageTimestamp,
  MessageStatus,
  Bubble,
  Attachment,
  Questionnaire,
  QuestionnaireStep,
  QuestionnaireOption,
  ColorPicker,
  List,
  ListItem,
  PageControl,
  PopupButton,
  Stepper,
  TimePicker,
  Toolbar,
  IconButton,
  Banner,
  BackdropSwitcher,
  LinkCard,
  CoverPlate,
  SearchTrigger,
  FolderTree,
  FileTile,
  Dropzone,
  Kanban,
  Gantt,
  UptimeStrip,
  LessonListRow,
  DateBlock,
  DateReel,
  Timeline,
  SuccessState,
  TicketEntry,
} from "glacia";
import { ChartDemo, CHART_SLUGS } from "./chart-demos";
import { AIDemo, AI_SLUGS } from "./ai-demos";
import { PhoneIcon, WifiIcon, VolumeIcon, BluetoothIcon, NotificationIcon, LockIcon, DashboardIcon, MailIcon, FolderIcon, SettingsIcon, ChevronRightIcon, UndoIcon, RedoIcon, ShareIcon } from "./icons";

function QuestionnaireDemo() {
  const [choice, setChoice] = useState<"glass" | "blur">("glass");
  return (
    <div className="w-full max-w-sm">
      <Questionnaire currentStep={2} totalSteps={4}>
        <QuestionnaireStep title="Appearance" description="Choose your system aesthetics">
          <QuestionnaireOption
            label="Liquid Glass"
            description="Real optical bending"
            selected={choice === "glass"}
            onClick={() => setChoice("glass")}
          />
          <QuestionnaireOption
            label="Frosted Blur"
            description="Universal fallback"
            selected={choice === "blur"}
            onClick={() => setChoice("blur")}
          />
        </QuestionnaireStep>
      </Questionnaire>
    </div>
  );
}


/* --- Wave 4 demo helpers (need their own state) --- */

function ColorPickerDemo() {
  const [colour, setColour] = useState("#007AFF");
  return (
    <div className="flex flex-col items-center gap-3">
      <ColorPicker value={colour} onChange={setColour} />
      <span className="text-sm opacity-70">Selected: {colour}</span>
    </div>
  );
}

function PageControlDemo() {
  const [page, setPage] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="gl-glass rounded-2xl px-10 py-8 text-center" style={{ minWidth: 220 }}>
        <div className="text-xs uppercase opacity-60 mb-1">Page</div>
        <div className="text-3xl font-semibold">{page + 1}</div>
      </div>
      <PageControl count={5} index={page} onChange={setPage} />
    </div>
  );
}

function StepperDemo() {
  const [count, setCount] = useState(1);
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm opacity-70">Quantity</span>
      <Stepper value={count} onValueChange={setCount} min={0} max={10} />
      <span className="text-sm font-semibold">{count}</span>
    </div>
  );
}

function TimePickerDemo() {
  const [time, setTime] = useState("9:41 AM");
  return (
    <div className="flex flex-col items-center gap-3">
      <TimePicker value={time} onChange={setTime} />
      <span className="text-sm opacity-70">{time}</span>
    </div>
  );
}

/* --- Card demo: the reference glass-card-basic demo, on Glacia's Card --- */

// Two rows of colour slide behind two cards, and the rims bend them as they
// pass. The rows move, so the cards are `live`: on the snapshot tier they
// repaint what is behind them every frame; desktop Chrome's exact lens
// bends the live backdrop already.
const CARD_DEMO_COLOURS = ["#0a84ff", "#ff6b3d", "#30d158", "#ff375f", "#ffd60a", "#bf5af2"];

function CardDemoRow({ shift, seconds, reverse = false }: { shift: number; seconds: number; reverse?: boolean }) {
  const pills = [...CARD_DEMO_COLOURS, ...CARD_DEMO_COLOURS].map(
    (_, i) => CARD_DEMO_COLOURS[(i + shift) % CARD_DEMO_COLOURS.length],
  );
  return (
    // Two identical halves slide by exactly one half (it stops under reduced motion).
    <div
      data-glass-marquee
      className="flex w-max"
      style={{ "--glass-marquee-duration": `${seconds}s`, animationDirection: reverse ? "reverse" : undefined } as CSSProperties}
    >
      {[0, 1].map((half) => (
        <div key={half} className="flex gap-3 pr-3">
          {pills.map((colour, i) => (
            <span key={i} className="h-12 w-24 shrink-0 rounded-full" style={{ background: colour }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// The rows fade in at both sides through a mask: an SVG ramp, clear at the
// edges and solid from 10% in, stretched over the whole width (narrow
// enough to stay clear of the cards).
const CARD_DEMO_FADE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>',
)}")`;
const cardDemoFade: CSSProperties = {
  maskImage: CARD_DEMO_FADE,
  WebkitMaskImage: CARD_DEMO_FADE,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

/** Today, read after mount so a prerendered page doesn't freeze the day it was built. */
function useToday() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  return today;
}

function CardDemo() {
  const { language, t } = useLanguage();
  const today = useToday();
  const events = [
    { title: t("Design review"), note: t("10:00 · Studio"), colour: "#0a84ff" },
    { title: t("Team standup"), note: t("14:30 · Room 4"), colour: "#ff6b3d" },
  ];
  return (
    // Where the two cards do not fit side by side (a phone, the /docs
    // showcase cell), only the first one shows, centred on the two rows.
    // The rows run from one side of the stage to the other: the scoped
    // style below drops the stage's side padding for this demo (the
    // reference site's `data-bleed`), stretches the demo surface to the
    // stage, carries the marquee (the glass CSS only ships with a mounted
    // GlassLayer), and hides the calendar card under 452px — `.gl-card`'s
    // unlayered `display: flex` would beat Tailwind's layered `hidden`.
    <div data-bleed className="gl-card-demo @container relative flex w-full items-center justify-center gap-5 py-14">
      <style>{`
        .demo-surface:has(> .gl-card-demo) { width: 100%; }
        .rd-stage:has(.gl-card-demo) { padding-left: 0; padding-right: 0; }
        .rd-showcase-stage:has(> .gl-card-demo) { padding-left: 0; padding-right: 0; }
        .rd-showcase-stage .gl-card-demo { padding-top: 24px; padding-bottom: 24px; }
        .gl-card-demo .gl-card-demo-calendar { display: none; }
        @container (min-width: 452px) {
          .gl-card-demo .gl-card-demo-calendar { display: flex; }
        }
        .gl-card-demo [data-glass-marquee] { animation: gl-card-demo-marquee var(--glass-marquee-duration, 5s) linear infinite; }
        @keyframes gl-card-demo-marquee { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) {
          .gl-card-demo [data-glass-marquee] { animation: none; }
        }
      `}</style>
      <div aria-hidden className="absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden" style={cardDemoFade}>
        <CardDemoRow shift={0} seconds={40} />
        <CardDemoRow shift={3} seconds={48} reverse />
      </div>

      {/* Inline padding/gap: .gl-card's unlayered padding and gap beat the layered p-4. */}
      <Card live className="flex size-44 flex-col justify-between p-4" style={{ padding: 16, gap: 0 }}>
        <div>
          <p className="flex items-center gap-1 text-[13px] font-semibold">
            {t("Istanbul")}
            <HugeiconsIcon icon={NavigationIcon} className="size-2.5 fill-current" />
          </p>
          <p className="mt-0.5 text-[44px] leading-none font-light tracking-[-0.04em]">16°</p>
        </div>
        <div className="text-[12px] leading-snug font-semibold">
          <HugeiconsIcon icon={CloudIcon} className="mb-1 size-4 fill-current" />
          <p>{t("Cloudy")}</p>
          <p className="opacity-60">{t("H:{high}° L:{low}°", { high: 19, low: 15 })}</p>
        </div>
      </Card>

      <Card live className="gl-card-demo-calendar h-44 w-64 flex-col justify-between p-5" style={{ padding: 20, gap: 0 }}>
        <div className="flex items-baseline justify-between">
          <p className="text-[14px] font-semibold">
            {today ? today.toLocaleDateString(language, { weekday: "long" }) : t("Today")}
          </p>
          <p className="text-[34px] leading-none font-semibold tracking-[-0.05em] tabular-nums">{today?.getDate()}</p>
        </div>
        <ul className="flex flex-col gap-2">
          {events.map((e) => (
            <li key={e.title} className="flex items-stretch gap-2.5">
              <span className="w-1 shrink-0 rounded-full" style={{ background: e.colour }} />
              <span>
                <span className="block text-[13px] leading-tight font-semibold">{e.title}</span>
                <span className="block text-[11px] font-medium opacity-60">{e.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function ComponentDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "glass":
      return (
        <Glass className="p-8 rounded-2xl max-w-sm text-center">
          <p className="font-semibold text-lg mb-1">Liquid Glass Primitive</p>
          <p className="text-sm opacity-80">
            Real optical refraction bending live background details behind this panel.
          </p>
        </Glass>
      );

    case "button":
      return (
        <div className="flex flex-wrap gap-3 items-center justify-center">
          <Button variant="filled">Prominent Action</Button>
          <Button variant="glass">Glass Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="glass" destructive>Destructive</Button>
          <Button variant="filled" size="sm">Small</Button>
          <Button variant="filled" size="lg">Large</Button>
        </div>
      );

    case "text":
      return (
        <div className="gl-glass p-6 rounded-2xl space-y-3 max-w-md text-left">
          <Text variant="h2">Optical Typography</Text>
          <Text variant="lead">Crisp legibility designed specifically over glass materials.</Text>
          <Text variant="p">
            Apple HIG requires dark text on light glass, and light text on dark glass with ample contrast.
          </Text>
          <Text variant="code">const effect = "liquid-glass";</Text>
        </div>
      );

    case "input":
      return (
        <div className="w-full max-w-sm space-y-3">
          <Input placeholder="Enter username..." />
          <Input type="password" placeholder="Enter password..." />
          <Input placeholder="Input with error state" error />
        </div>
      );

    case "textarea":
      return (
        <div className="w-full max-w-sm">
          <Textarea placeholder="Type feedback or project notes here..." rows={4} />
        </div>
      );

    case "label":
      return (
        <div className="space-y-2 w-full max-w-sm">
          <Label htmlFor="demo-email">Account Email</Label>
          <Input id="demo-email" type="email" placeholder="alexander@glacia.dev" />
        </div>
      );

    case "card":
      return <CardDemo />;

    case "badge":
      return (
        <div className="flex flex-wrap gap-2 items-center justify-center">
          <Badge variant="default">Liquid Glass</Badge>
          <Badge variant="secondary">New</Badge>
          <Badge variant="destructive">Critical</Badge>
          <Badge variant="outline">Verified</Badge>
        </div>
      );

    case "avatar":
      return (
        <div className="flex gap-4 items-center justify-center">
          <Avatar>
            <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120" alt="Sarah" />
            <AvatarFallback>ST</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>GL</AvatarFallback>
          </Avatar>
        </div>
      );

    case "separator":
      return (
        <div className="gl-glass p-6 rounded-2xl w-full max-w-xs space-y-3">
          <p className="text-sm">Upper section</p>
          <Separator />
          <p className="text-sm">Lower section</p>
        </div>
      );

    case "skeleton":
      return (
        <div className="flex items-center gap-4 w-full max-w-sm">
          <Skeleton style={{ width: 48, height: 48, borderRadius: 24 }} />
          <div className="space-y-2 flex-1">
            <Skeleton style={{ height: 16, width: "80%" }} />
            <Skeleton style={{ height: 12, width: "60%" }} />
          </div>
        </div>
      );

    case "spinner":
      return (
        <div className="gl-glass p-6 rounded-2xl flex gap-6 items-center justify-center">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </div>
      );

    case "progress":
      return (
        <div className="w-full max-w-sm space-y-2">
          <div className="flex justify-between text-xs">
            <span>Optimizing shaders...</span>
            <span>72%</span>
          </div>
          <Progress value={72} />
        </div>
      );

    case "switch":
      return (
        <div className="gl-glass p-6 rounded-2xl flex items-center gap-4">
          <Switch aria-label="Enable Liquid Refraction" defaultChecked />
          <span className="text-sm font-medium">Liquid Refraction</span>
        </div>
      );

    case "slider":
      return (
        <div className="gl-glass p-6 rounded-2xl w-full max-w-sm space-y-3">
          <div className="flex justify-between text-xs">
            <span>Refraction Strength</span>
            <span>65%</span>
          </div>
          <Slider defaultValue={65} />
        </div>
      );

    case "search-field":
      return (
        <div className="w-full max-w-sm">
          <SearchField placeholder="Search components, tokens, guides..." />
        </div>
      );

    case "checkbox":
      return (
        <div className="flex items-center gap-3">
          <Checkbox id="demo-check" defaultChecked />
          <Label htmlFor="demo-check">Synchronize optical presets across devices</Label>
        </div>
      );

    case "radio-group":
      return (
        <RadioGroup defaultValue="regular" className="space-y-2">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="regular" id="opt-1" />
            <Label htmlFor="opt-1">Regular (Frosted, optimal contrast)</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="clear" id="opt-2" />
            <Label htmlFor="opt-2">Clear (Transparent, floating over video)</Label>
          </div>
        </RadioGroup>
      );

    case "select":
      return (
        <Select defaultValue="chromeweb">
          <SelectTrigger className="w-72">
            <SelectValue placeholder="Select platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="chromeweb">Chromium (SVG Refraction)</SelectItem>
            <SelectItem value="safari">Safari (Layer 1 Blur)</SelectItem>
            <SelectItem value="firefox">Firefox (Layer 1 Blur)</SelectItem>
            <SelectItem value="ios">iOS 26+ (UIGlassEffect)</SelectItem>
          </SelectContent>
        </Select>
      );

    case "tabs":
      return (
        <Tabs defaultValue="overview" className="w-full max-w-sm">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="specs">Specs</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-2 text-sm">
            Overview: Liquid Glass engineered with real physics.
          </TabsContent>
          <TabsContent value="features" className="pt-2 text-sm">
            Features: Chromium refraction, iOS 26 UIGlassEffect, universal fallbacks.
          </TabsContent>
          <TabsContent value="specs" className="pt-2 text-sm">
            Specs: Zero external CSS framework requirements, standalone React primitives.
          </TabsContent>
        </Tabs>
      );

    case "segmented-control":
      return (
        <SegmentedControl
          defaultValue="daily"
          items={[
            { value: "daily", label: "Daily" },
            { value: "weekly", label: "Weekly" },
            { value: "monthly", label: "Monthly" },
          ]}
        />
      );

    case "tab-bar":
      return (
        <TabBar
          defaultValue="home"
          items={[
            { value: "home", label: "Home" },
            { value: "explore", label: "Explore" },
            { value: "library", label: "Library" },
            { value: "profile", label: "Profile" },
          ]}
        />
      );

    case "accordion":
      return (
        <Accordion type="single" collapsible className="w-full max-w-sm">
          <AccordionItem value="item-1">
            <AccordionTrigger>What makes Glacia different?</AccordionTrigger>
            <AccordionContent>
              Unlike simple backdrop-blur kits, Glacia implements genuine SVG refraction on Chromium and native UIGlassEffect on iOS 26.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>What is the Browser Rule?</AccordionTrigger>
            <AccordionContent>
              Safari & Firefox receive Layer 1 (frosted blur + specular rim + soft shadow) via @supports so nothing breaks.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      );

    case "dialog":
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="filled">Open Dialog Modal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Liquid Glass Dialog</DialogTitle>
              <DialogDescription>Floating modal layer with backdrop blur scrim.</DialogDescription>
            </DialogHeader>
            <p className="text-sm">Focus trapped, Escape key closes, smooth entry animation.</p>
            <DialogFooter>
              <Button variant="filled" size="sm">Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );

    case "alert-dialog":
      return (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="glass" destructive>Reset System Settings</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset settings to factory default?</AlertDialogTitle>
              <AlertDialogDescription>
                This will reset your custom lens refractive index back to 1.5.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );

    case "popover":
      return (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="glass">Trigger Popover</Button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <p className="font-semibold text-sm">Optical Tuning</p>
            <p className="text-xs text-muted-foreground mt-1">
              Collision detection and light dismiss are built in.
            </p>
          </PopoverContent>
        </Popover>
      );

    case "dropdown-menu":
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="glass">Actions ▾</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Duplicate Layer</DropdownMenuItem>
            <DropdownMenuItem>Export as PNG</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive>Delete Surface</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

    case "menu":
      return (
        <Menu
          aria-label="App Menu"
          items={[
            { label: "Share Preset", onSelect: () => alert("Share clicked") },
            { label: "Duplicate", onSelect: () => alert("Duplicate clicked") },
            "separator",
            { label: "Delete", destructive: true, onSelect: () => alert("Delete clicked") },
          ]}
        />
      );

    case "tooltip":
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="glass">Hover for Tooltip</Button>
            </TooltipTrigger>
            <TooltipContent>Liquid Glass Tooltip Capsule</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );

    case "sonner":
      return (
        <div>
          <Toaster position="bottom-right" />
          <Button
            variant="filled"
            onClick={() =>
              toast("Preset Applied", {
                description: "Apple iOS 26 refraction profile loaded.",
              })
            }
          >
            Dispatch Toast Notification
          </Button>
        </div>
      );

    case "table":
      return (
        <Table className="max-w-md">
          <TableHeader>
            <TableRow>
              <TableHead>Platform</TableHead>
              <TableHead>Material</TableHead>
              <TableHead>Refraction</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">Chromium</TableCell>
              <TableCell>SVG Filter</TableCell>
              <TableCell>Real Bend</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Safari</TableCell>
              <TableCell>Layer 1</TableCell>
              <TableCell>Frosted Blur</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">iOS 26+</TableCell>
              <TableCell>UIGlassEffect</TableCell>
              <TableCell>Native Glass</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );

    case "sidebar":
      return (
        <SidebarProvider defaultOpen={true}>
          <div className="flex h-[480px] w-full max-w-xl gap-3 p-3.5" style={{ maxWidth: "100%", boxSizing: "border-box" }}>
            <Sidebar variant="inset" style={{ width: "min(248px, 52vw)" }}>
              <SidebarHeader>
                <SidebarBrand name="Northwind" />
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup label="Workspace">
                  <SidebarMenu>
                    <SidebarMenuItem><SidebarMenuButton isActive icon={<DashboardIcon width={18} height={18} />}>Overview</SidebarMenuButton></SidebarMenuItem>
                    <SidebarMenuItem><SidebarMenuButton icon={<MailIcon width={18} height={18} />} badge="6">Messages</SidebarMenuButton></SidebarMenuItem>
                    <SidebarMenuItem><SidebarMenuButton icon={<FolderIcon width={18} height={18} />}>Projects</SidebarMenuButton></SidebarMenuItem>
                    <SidebarMenuItem><SidebarMenuButton icon={<SettingsIcon width={18} height={18} />}>Settings</SidebarMenuButton></SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <SidebarUser avatar={<Avatar><AvatarFallback>BF</AvatarFallback></Avatar>} name="Binyam Feyissa" description="Workspace owner" />
              </SidebarFooter>
            </Sidebar>
            <SidebarInset>
              <div className="flex items-center gap-3 p-2">
                <SidebarTrigger />
                <span className="text-xs opacity-70">Main Content Canvas</span>
              </div>
            </SidebarInset>
          </div>
        </SidebarProvider>
      );

    case "scroll-area":
      return (
        <ScrollArea type="always" style={{ height: 160, width: 280, maxWidth: "100%", borderRadius: 16, padding: 16 }}>
          <div className="space-y-3 text-sm">
            <p className="font-medium">Apple's Liquid Glass</p>
            <p>Real optical refraction on web and iOS from one API.</p>
            <p>Layer 1 frosted blur supported in all browsers.</p>
            <p>Layer 2 Chromium bend behind @supports.</p>
            <p>Native iOS 26 UIGlassEffect integration.</p>
            <p>Independent, open-source under MIT.</p>
          </div>
        </ScrollArea>
      );


    case "button-group":
      return (
        <ButtonGroup variant="segmented">
          <Button size="sm">Day</Button>
          <Button size="sm" variant="filled">Week</Button>
          <Button size="sm">Month</Button>
          <Button size="sm">Year</Button>
        </ButtonGroup>
      );

    case "toggle":
      return (
        <div className="flex gap-3">
          <Toggle defaultPressed variant="glass">Live Photos</Toggle>
          <Toggle variant="glass">Night Mode</Toggle>
          <Toggle variant="glass">Spatial Audio</Toggle>
        </div>
      );

    case "input-group":
      return (
        <div className="w-full max-w-sm">
          <InputGroup>
            <InputGroupAddon align="leading">https://</InputGroupAddon>
            <Input placeholder="apple.com/vision" />
            <InputGroupAddon align="trailing">
              <Button size="sm" variant="ghost">Go</Button>
            </InputGroupAddon>
          </InputGroup>
        </div>
      );

    case "field":
      return (
        <div className="w-full max-w-sm">
          <Field label="Apple Account" required description="Your verified iCloud or Developer ID.">
            <Input placeholder="steve@apple.com" />
          </Field>
        </div>
      );

    case "form":
      return (
        <div className="w-full max-w-sm">
          <Form onSubmit={(e) => e.preventDefault()}>
            <Field label="Passkey Label">
              <Input placeholder="Studio Display Touch ID" />
            </Field>
            <Button type="submit" variant="filled" className="w-full">Register Passkey</Button>
          </Form>
        </div>
      );

    case "combobox":
      return (
        <div className="w-full max-w-xs">
          <Combobox
            placeholder="Select Campus..."
            options={[
              { value: "cupertino", label: "Cupertino (Apple Park)" },
              { value: "austin", label: "Austin Campus" },
              { value: "london", label: "Battersea Power Station" },
              { value: "tokyo", label: "Roppongi Hills" },
            ]}
          />
        </div>
      );

    case "calendar":
      return <Calendar />;

    case "chart":
      return (
        <div className="w-full max-w-md">
          <Chart
            type="area"
            color="#34c759"
            valueSuffix=" bpm"
            data={[
              { label: "Mon", value: 62 },
              { label: "Tue", value: 68 },
              { label: "Wed", value: 85 },
              { label: "Thu", value: 74 },
              { label: "Fri", value: 92 },
              { label: "Sat", value: 104 },
              { label: "Sun", value: 78 },
            ]}
          />
        </div>
      );

    case "empty":
      return (
        <Empty
          icon={<span>📬</span>}
          title="All Caught Up"
          description="There are no pending review items in your Glacia queue."
          action={<Button variant="filled">Check Again</Button>}
        />
      );

    case "item":
      return (
        <div className="w-full max-w-sm space-y-2">
          <Item
            icon={<WifiIcon width={18} height={18} />}
            iconTint="#0088ff"
            title="Wi-Fi"
            description="Apple Park 5GHz"
            accessory={<Switch defaultChecked />}
          />
          <Separator />
          <Item
            icon={<VolumeIcon width={18} height={18} />}
            iconTint="#ff9500"
            title="Sound & Haptics"
            description="Personalized Spatial Audio"
            accessory={<ChevronRightIcon width={16} height={16} />}
            interactive
          />
        </div>
      );

    case "hover-card":
      return (
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant="glass">Hover over @tim_cook</Button>
          </HoverCardTrigger>
          <HoverCardContent style={{ width: 256, padding: 16 }}>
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

    case "context-menu":
      return (
        <ContextMenu>
          <ContextMenuTrigger className="gl-glass p-8 rounded-2xl text-center text-sm w-full max-w-sm cursor-context-menu">
            Right-click or press-and-hold on this glass panel
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Back <ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuItem>Forward <ContextMenuShortcut>⌘]</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuItem>Reload <ContextMenuShortcut>⌘R</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem destructive>Delete</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      );

    case "drawer":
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

    case "sheet":
      return (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="glass">Open Side Inspector</Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Properties Inspector</SheetTitle>
              <SheetDescription>Real refraction parameters and live tokens.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      );

    case "toast":
      return (
        <ToastProvider>
          <Toast defaultOpen>
            <div>
              <ToastTitle>AirPods Pro (2nd Gen)</ToastTitle>
              <ToastDescription>Connected · 98% Battery</ToastDescription>
            </div>
          </Toast>
          <ToastViewport className="!relative !inset-auto !bottom-auto !right-auto" />
        </ToastProvider>
      );

    case "breadcrumb":
      return (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/">iCloud Drive</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="#">Designs</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Liquid Glass</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      );

    case "navigation-menu":
      return (
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Mac</NavigationMenuTrigger>
              <NavigationMenuContent className="p-4 w-48">
                <p className="text-sm font-semibold">MacBook Pro</p>
                <p className="text-xs opacity-70">M4 Pro & M4 Max</p>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger>iPad</NavigationMenuTrigger>
              <NavigationMenuContent className="p-4 w-48">
                <p className="text-sm font-semibold">iPad Pro</p>
                <p className="text-xs opacity-70">Ultra Retina XDR</p>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

    case "pagination":
      return (
        <Pagination>
          <PaginationContent>
            <PaginationItem><PaginationPrevious href="#" /></PaginationItem>
            <PaginationItem><PaginationLink href="#" isActive>1</PaginationLink></PaginationItem>
            <PaginationItem><PaginationLink href="#">2</PaginationLink></PaginationItem>
            <PaginationItem><PaginationLink href="#">3</PaginationLink></PaginationItem>
            <PaginationItem><PaginationNext href="#" /></PaginationItem>
          </PaginationContent>
        </Pagination>
      );

    case "collapsible":
      return (
        <Collapsible defaultOpen className="p-4 w-full max-w-sm">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between">
              <span>Developer Details</span>
              <span className="opacity-60">⌄</span>
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 text-xs opacity-80 leading-relaxed">
            WebGL2 and SVG refraction displacement diagnostics. Layer 1 frosted blur supported in Safari/Firefox.
          </CollapsibleContent>
        </Collapsible>
      );

    case "data-table":
      return (
        <div className="w-full max-w-lg" style={{ maxWidth: "100%", minWidth: 0 }}>
          <DataTable
            data={[
              { id: 1, name: "Mac Studio M4", category: "Desktop", price: "$1,999" },
              { id: 2, name: "Studio Display", category: "Display", price: "$1,599" },
              { id: 3, name: "Pro Display XDR", category: "Pro Display", price: "$4,999" },
            ]}
            columns={[
              { key: "name", header: "Hardware", sortable: true },
              { key: "category", header: "Category" },
              { key: "price", header: "Price", sortable: true },
            ]}
          />
        </div>
      );


    case "toggle-group":
      return (
        <ToggleGroup type="multiple" defaultValue={["bold", "italic"]}>
          <ToggleGroupItem value="bold">B</ToggleGroupItem>
          <ToggleGroupItem value="italic">I</ToggleGroupItem>
          <ToggleGroupItem value="underline">U</ToggleGroupItem>
        </ToggleGroup>
      );

    case "input-otp":
      return (
        <div className="flex flex-col items-center gap-3">
          <InputOTP maxLength={6} defaultValue="941">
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
          <span className="text-xs opacity-60">Type or paste 6-digit verification code</span>
        </div>
      );

    case "command":
      return (
        <div className="w-full max-w-sm">
          <Command>
            <CommandInput placeholder="Search system settings…" />
            <CommandList>
              <CommandGroup heading="Quick Jump">
                <CommandItem>
                  <span>Wi-Fi Network</span>
                  <CommandShortcut>⌘1</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <span>Displays & True Tone</span>
                  <CommandShortcut>⌘2</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <span>Sound Output</span>
                  <CommandShortcut>⌘3</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      );

    case "carousel":
      return (
        <div className="w-full max-w-sm py-4">
          <Carousel>
            <CarouselContent>
              {["iPhone 16 Pro", "Apple Watch Ultra 2", "MacBook Pro M4"].map((title, i) => (
                <CarouselItem key={i}>
                  <div className="p-8 rounded-2xl text-center gl-glass">
                    <span className="mb-2 flex justify-center" aria-hidden>
                      <PhoneIcon width={26} height={26} />
                    </span>
                    <h4 className="font-semibold">{title}</h4>
                    <p className="text-xs opacity-70 mt-1">Engineered with Liquid Glass</p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
            <CarouselDots />
          </Carousel>
        </div>
      );


    case "kbd":
      return (
        <div className="flex flex-wrap items-center gap-2">
          <Kbd size="lg">⌘</Kbd>
          <Kbd size="lg">⇧</Kbd>
          <Kbd size="lg">P</Kbd>
          <span className="text-xs opacity-60 ml-2">Command Palette</span>
        </div>
      );

    case "code-block":
      return (
        <div className="w-full max-w-md">
          <CodeBlock
            filename="LiquidGlass.tsx"
            language="typescript"
            code={`import { Glass } from "glacia";\n\nexport function Hero() {\n  return (\n    <Glass className="p-6 rounded-2xl">\n      <h1>Refractive Optics</h1>\n    </Glass>\n  );\n}`}
          />
        </div>
      );

    case "marker":
      return (
        <div className="flex flex-col items-center gap-6 py-4">
          <Marker color="blue" label="Apple Park · 1 Apple Park Way" />
          <p className="text-sm">
            Inspect live elements beneath <TextMarker variant="yellow">chromatic dispersion</TextMarker> borders.
          </p>
        </div>
      );

    case "menubar":
      return (
        <div className="w-full flex justify-center">
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>Glacia</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>About Glacia</MenubarItem>
                <MenubarItem>Settings… <MenubarShortcut>⌘,</MenubarShortcut></MenubarItem>
                <MenubarSeparator />
                <MenubarItem>Hide Glacia <MenubarShortcut>⌘H</MenubarShortcut></MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>New Canvas <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
                <MenubarItem>Export… <MenubarShortcut>⇧⌘E</MenubarShortcut></MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>View</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>Toggle Refraction Layer</MenubarItem>
                <MenubarItem>Enter Full Screen <MenubarShortcut>⌃⌘F</MenubarShortcut></MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </div>
      );


    case "bubble":
      return (
        <div className="w-full max-w-sm flex flex-col gap-2">
          <Bubble side="assistant" time="9:41 AM">
            Designing for iOS 26 Liquid Glass.
          </Bubble>
          <Bubble side="user" variant="gradient" time="9:42 AM">
            The glass bends the backdrop.
          </Bubble>
          <Bubble side="assistant" variant="solid" time="9:43 AM">
            Solid and glass sit side by side.
          </Bubble>
        </div>
      );

    case "message":
      return (
        <div className="w-full max-w-sm flex flex-col gap-3">
          <Message role="assistant">
            <MessageAvatar fallback="" />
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

    case "attachment":
      return (
        <div className="flex flex-wrap gap-3">
          <Attachment name="Keynote-iOS26.pdf" size="8.4 MB" type="pdf" onRemove={() => {}} />
          <Attachment name="VoiceMemo-Optics.m4a" size="1.8 MB" type="audio" />
        </div>
      );

    case "questionnaire":
      return <QuestionnaireDemo />;


    case "color-picker":
      return <ColorPickerDemo />;

    case "list":
      return (
        <div className="w-full max-w-sm">
          <List header="Settings">
            <ListItem leading={<WifiIcon width={18} height={18} />} leadingTint="#0088ff" chevron>Wi-Fi</ListItem>
            <ListItem leading={<BluetoothIcon width={18} height={18} />} leadingTint="#007aff" trailing="On" chevron>Bluetooth</ListItem>
            <ListItem leading={<NotificationIcon width={18} height={18} />} leadingTint="#ff3b30" trailing="3" chevron>Notifications</ListItem>
            <ListItem leading={<LockIcon width={18} height={18} />} leadingTint="#007aff" chevron>Privacy &amp; Security</ListItem>
          </List>
        </div>
      );

    case "page-control":
      return <PageControlDemo />;

    case "popup-button":
      return (
        <PopupButton
          label="Sort by"
          items={[
            { label: "Name", onPress: () => {} },
            { label: "Date Modified", onPress: () => {} },
            { label: "Size", onPress: () => {} },
          ]}
        />
      );

    case "stepper":
      return <StepperDemo />;

    case "time-picker":
      return <TimePickerDemo />;

    case "toolbar":
      return (
        <Toolbar
          aria-label="Editing"
          items={[
            { icon: <UndoIcon width={17} height={17} />, label: "Undo", onPress: () => {} },
            { icon: <RedoIcon width={17} height={17} />, label: "Redo", onPress: () => {} },
            { icon: "B", label: "Bold", onPress: () => {}, active: true, toggle: true },
            { icon: "I", label: "Italic", onPress: () => {}, toggle: true },
            { icon: <ShareIcon width={17} height={17} />, label: "Share", onPress: () => {} },
          ]}
        />
      );

    case "icon-button":
      return (
        <div className="flex gap-3">
          <IconButton icon="↗" aria-label="Share" />
          <IconButton icon="✕" aria-label="Delete" variant="filled" destructive />
        </div>
      );

    case "banner":
      return (
        <Banner
          tone="success"
          title="Saved"
          description="Your changes are live."
          dismissible
          onDismiss={() => {}}
        />
      );

    case "backdrop-switcher":
      return (
        <BackdropSwitcher
          aria-label="Backdrop"
          defaultValue="dark"
          onValueChange={() => {}}
        />
      );

    case "link-card":
      return (
        <LinkCard href="/templates/admin-suite">
          <CardHeader>
            <CardTitle>Admin Suite</CardTitle>
            <CardDescription>A dashboard template.</CardDescription>
          </CardHeader>
        </LinkCard>
      );

    case "cover-plate":
      return (
        <div className="w-full max-w-sm">
          <CoverPlate
            media={<img src="/hero/tahoe-dark.jpg" alt="Lake Tahoe at dusk" />}
            title="Tahoe"
            description="The image backdrop."
          />
        </div>
      );

    case "search-trigger":
      return <SearchTrigger onClick={() => {}} />;

    case "folder-tree":
      return (
        <div className="w-full max-w-sm">
          <FolderTree
            items={[
              {
                id: "docs",
                label: "Documents",
                defaultExpanded: true,
                children: [{ id: "resume", label: "Resume.pdf" }],
              },
            ]}
            onSelect={() => {}}
          />
        </div>
      );

    case "file-tile":
      return (
        <div className="w-full max-w-sm">
          <FileTile
            name="Resume.pdf"
            meta="2.1 MB · Today"
            selected
            onSelect={() => {}}
          />
        </div>
      );

    case "dropzone":
      return (
        <div className="w-full max-w-sm">
          <Dropzone
            label="Drop files here"
            description="or click to browse"
            multiple
            onFiles={() => {}}
          />
        </div>
      );

    case "kanban":
      return (
        <Kanban
          columns={[
            {
              id: "todo",
              title: "To do",
              cards: [{ id: "a", title: "Design the board" }],
            },
          ]}
          onSelectCard={() => {}}
        />
      );

    case "gantt":
      return (
        <div className="w-full max-w-md">
          <Gantt
            rows={[
              {
                label: "Design",
                bars: [{ label: "Research", start: 0, end: 0.25 }],
              },
            ]}
          />
        </div>
      );

    case "uptime-strip":
      return (
        <div className="w-full max-w-md">
          <UptimeStrip
            segments={[
              { status: "up", label: "Nov 23 — all systems normal" },
              { status: "degraded", label: "Nov 24 — elevated latency" },
              { status: "down", label: "Nov 25 — outage" },
            ]}
            overall={99.9}
          />
        </div>
      );

    case "lesson-list-row":
      return (
        <div className="w-full max-w-sm">
          <LessonListRow index={1} title="Refraction basics" duration="12:04" completed />
          <LessonListRow index={2} title="Frost and tint" duration="08:31" onSelect={() => {}} />
          <LessonListRow index={3} title="Shipping 0.6.0" duration="15:00" locked />
        </div>
      );

    case "date-block":
      return <DateBlock date={new Date(2026, 10, 25)} />;

    case "date-reel":
      return <DateReel defaultValue="2026-12-15T09:00" aria-label="Date and time" />;

    case "timeline":
      return (
        <div className="w-full max-w-sm">
          <Timeline
            items={[
              { title: "Order placed", time: "09:30", description: "Payment confirmed.", state: "done" },
              { title: "Shipped", time: "12:15", state: "current" },
              { title: "Delivered", time: "Tomorrow", state: "upcoming" },
            ]}
          />
        </div>
      );

    case "success-state":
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

    case "ticket-entry":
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

    default:
      // Charts have their own demo module: each needs a real dataset, not a
      // generic placeholder, so they are dispatched there rather than here.
      if (CHART_SLUGS.includes(slug)) {
        return <ChartDemo slug={slug} />;
      }
      // AI components need working state (streams, toggles, timers), so they
      // have their own demo module too.
      if (AI_SLUGS.includes(slug)) {
        return <AIDemo slug={slug} />;
      }
      return <div>Component Demo</div>;
  }
}
