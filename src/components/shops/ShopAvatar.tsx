import Image from 'next/image';
import {productImageSrc} from '@/lib/product-images';
export default function ShopAvatar({name,logoUrl}:{name:string;logoUrl?:string|null}){
 return <span aria-hidden className="inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary align-middle font-bold text-white">{logoUrl
 ? <Image unoptimized src={productImageSrc({imageUrl:logoUrl})} alt="" width={36} height={36} className="size-full bg-white object-contain"/>
 :name.charAt(0)}</span>;
}