import Stack from './vendor/Stack'

interface Props { photos: { src: string; alt: string }[]; label: string }
export default function Prints({ photos, label }: Props) {
  return <Stack layout="pile" visible={5} spread={0.55} depth={0} radius={2} frame={12} frameColor="#fdfbf6" tilt={14} sendToBackOnClick ariaLabel={label}
    cards={photos.map((p) => <img key={p.src} src={p.src} alt={p.alt} draggable={false} />)} />
}
