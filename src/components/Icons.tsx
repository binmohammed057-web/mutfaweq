import type { LucideIcon, LucideProps } from 'lucide-react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  AppWindow,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Atom,
  BarChart3,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardCheck,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Facebook,
  FileBox,
  FileText,
  FlaskConical,
  FolderDown,
  GitBranch,
  GraduationCap,
  HardDrive,
  HelpCircle,
  Home,
  Image as LucideImage,
  ImagePlus,
  Instagram,
  LayoutGrid,
  Leaf,
  Link2,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MoreHorizontal,
  MousePointerClick,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  Twitter,
  Upload,
  Users,
  X,
  Youtube,
} from 'lucide-react';

/**
 * Unified stroke weight for the entire site's icon system (single library: Lucide).
 * Every icon component exported from this module shares consistent line thickness
 * and crisp rounded geometry across public pages and the admin dashboard.
 */
export const ICON_STROKE_WIDTH = 1.85;

function withUniformStroke(Icon: LucideIcon, displayName: string): LucideIcon {
  const Wrapped = ((props: LucideProps) => (
    <Icon strokeWidth={props.strokeWidth ?? ICON_STROKE_WIDTH} {...props} />
  )) as LucideIcon;
  Wrapped.displayName = displayName;
  return Wrapped;
}

export type AppIconComponent = LucideIcon;

export const ActivityIcon = withUniformStroke(Activity, 'ActivityIcon');
export const AlertCircleIcon = withUniformStroke(AlertCircle, 'AlertCircleIcon');
export const AlertTriangleIcon = withUniformStroke(AlertTriangle, 'AlertTriangleIcon');
export const AppWindowIcon = withUniformStroke(AppWindow, 'AppWindowIcon');
export const ArrowDownIcon = withUniformStroke(ArrowDown, 'ArrowDownIcon');
export const ArrowLeftIcon = withUniformStroke(ArrowLeft, 'ArrowLeftIcon');
export const ArrowUpIcon = withUniformStroke(ArrowUp, 'ArrowUpIcon');
export const AtomIcon = withUniformStroke(Atom, 'AtomIcon');
export const BarChartIcon = withUniformStroke(BarChart3, 'BarChartIcon');
export const BookOpenIcon = withUniformStroke(BookOpen, 'BookOpenIcon');
export const CalculatorIcon = withUniformStroke(Calculator, 'CalculatorIcon');
export const CalendarIcon = withUniformStroke(Calendar, 'CalendarIcon');
export const CheckIcon = withUniformStroke(Check, 'CheckIcon');
export const CheckCircleIcon = withUniformStroke(CheckCircle2, 'CheckCircleIcon');
export const ChevronDownIcon = withUniformStroke(ChevronDown, 'ChevronDownIcon');
export const ChevronLeftIcon = withUniformStroke(ChevronLeft, 'ChevronLeftIcon');
export const ChevronUpIcon = withUniformStroke(ChevronUp, 'ChevronUpIcon');
export const ClipboardCheckIcon = withUniformStroke(ClipboardCheck, 'ClipboardCheckIcon');
export const CopyIcon = withUniformStroke(Copy, 'CopyIcon');
export const DatabaseIcon = withUniformStroke(Database, 'DatabaseIcon');
export const DownloadIcon = withUniformStroke(Download, 'DownloadIcon');
export const EditIcon = withUniformStroke(Edit3, 'EditIcon');
export const ExternalLinkIcon = withUniformStroke(ExternalLink, 'ExternalLinkIcon');
export const EyeIcon = withUniformStroke(Eye, 'EyeIcon');
export const EyeOffIcon = withUniformStroke(EyeOff, 'EyeOffIcon');
export const FacebookIcon = withUniformStroke(Facebook, 'FacebookIcon');
export const FileBoxIcon = withUniformStroke(FileBox, 'FileBoxIcon');
export const FileTextIcon = withUniformStroke(FileText, 'FileTextIcon');
export const FlaskIcon = withUniformStroke(FlaskConical, 'FlaskIcon');
export const FolderDownIcon = withUniformStroke(FolderDown, 'FolderDownIcon');
export const GitBranchIcon = withUniformStroke(GitBranch, 'GitBranchIcon');
export const GraduationCapIcon = withUniformStroke(GraduationCap, 'GraduationCapIcon');
export const HardDriveIcon = withUniformStroke(HardDrive, 'HardDriveIcon');
export const HelpCircleIcon = withUniformStroke(HelpCircle, 'HelpCircleIcon');
export const HomeIcon = withUniformStroke(Home, 'HomeIcon');
export const ImageIcon = withUniformStroke(LucideImage, 'ImageIcon');
export const ImagePlusIcon = withUniformStroke(ImagePlus, 'ImagePlusIcon');
export const InstagramIcon = withUniformStroke(Instagram, 'InstagramIcon');
export const LayoutGridIcon = withUniformStroke(LayoutGrid, 'LayoutGridIcon');
export const LeafIcon = withUniformStroke(Leaf, 'LeafIcon');
export const LinkIcon = withUniformStroke(Link2, 'LinkIcon');
export const LogOutIcon = withUniformStroke(LogOut, 'LogOutIcon');
export const MailIcon = withUniformStroke(Mail, 'MailIcon');
export const MapPinIcon = withUniformStroke(MapPin, 'MapPinIcon');
export const MenuIcon = withUniformStroke(Menu, 'MenuIcon');
export const MoreHorizontalIcon = withUniformStroke(MoreHorizontal, 'MoreHorizontalIcon');
export const MousePointerClickIcon = withUniformStroke(MousePointerClick, 'MousePointerClickIcon');
export const PhoneIcon = withUniformStroke(Phone, 'PhoneIcon');
export const PlayIcon = withUniformStroke(Play, 'PlayIcon');
export const PlusIcon = withUniformStroke(Plus, 'PlusIcon');
export const RefreshIcon = withUniformStroke(RefreshCw, 'RefreshIcon');
export const RocketIcon = withUniformStroke(Rocket, 'RocketIcon');
export const RotateCcwIcon = withUniformStroke(RotateCcw, 'RotateCcwIcon');
export const SaveIcon = withUniformStroke(Save, 'SaveIcon');
export const SearchIcon = withUniformStroke(Search, 'SearchIcon');
export const SendIcon = withUniformStroke(Send, 'SendIcon');
export const SettingsIcon = withUniformStroke(Settings, 'SettingsIcon');
export const ShieldAlertIcon = withUniformStroke(ShieldAlert, 'ShieldAlertIcon');
export const ShieldCheckIcon = withUniformStroke(ShieldCheck, 'ShieldCheckIcon');
export const SmartphoneIcon = withUniformStroke(Smartphone, 'SmartphoneIcon');
export const StarIcon = withUniformStroke(Star, 'StarIcon');
export const TrashIcon = withUniformStroke(Trash2, 'TrashIcon');
export const TwitterIcon = withUniformStroke(Twitter, 'TwitterIcon');
export const UploadIcon = withUniformStroke(Upload, 'UploadIcon');
export const UsersIcon = withUniformStroke(Users, 'UsersIcon');
export const CloseIcon = withUniformStroke(X, 'CloseIcon');
export const YoutubeIcon = withUniformStroke(Youtube, 'YoutubeIcon');
