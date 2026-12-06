import {
  Award, BarChart3, BookOpen, Brain, Briefcase, Cloud, Code2, Container, Database, Flame, Footprints,
  HeartHandshake, Library, Megaphone, Palette, Rocket, ShieldCheck, Smartphone, Sparkles, Star, Trophy,
  GraduationCap, Globe, Cpu, Camera, Music, Calculator, FlaskConical, Languages, Lightbulb,
} from 'lucide-react';

export const ICONS = {
  Award, BarChart3, BookOpen, Brain, Briefcase, Cloud, Code2, Container, Database, Flame, Footprints,
  HeartHandshake, Library, Megaphone, Palette, Rocket, ShieldCheck, Smartphone, Sparkles, Star, Trophy,
  GraduationCap, Globe, Cpu, Camera, Music, Calculator, FlaskConical, Languages, Lightbulb,
};

export const COVER_ICONS = ['BookOpen', 'Code2', 'BarChart3', 'Brain', 'Cloud', 'ShieldCheck', 'Smartphone', 'Palette', 'Briefcase', 'Megaphone', 'Sparkles', 'Database', 'Container', 'Globe', 'Cpu', 'Camera', 'Music', 'Calculator', 'FlaskConical', 'Languages', 'Lightbulb', 'GraduationCap'];

export default function Icon({ name, ...props }) {
  const Cmp = ICONS[name] || BookOpen;
  return <Cmp {...props} />;
}
