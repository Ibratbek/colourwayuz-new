import {LegacyPage, pageMetadata, staticParams} from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = staticParams;

type Props = {params: Promise<{slug?: string[]}>};
export async function generateMetadata({params}: Props) {
  return pageMetadata('uz', (await params).slug);
}
export default async function Page({params}: Props) {
  return <LegacyPage slug={(await params).slug} />;
}
