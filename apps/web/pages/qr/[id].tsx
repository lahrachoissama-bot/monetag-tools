import { useRouter } from 'next/router';
import { SeoHead } from '../../components/SeoHead';
import { AdUnit } from '../../components/AdUnit';

export default function QrDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  return (
    <>
      <SeoHead
        title={`QR Code ${id ? `#${id}` : 'Details'}`}
        description="View and download your generated QR code."
      />

      <div className="text-center py-12">
        <AdUnit slot="qr-detail" format="rectangle" />
        <p className="text-gray-500 mt-4">
          QR code details for: {id}
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Use the QR Generator to create new codes
        </p>
      </div>
    </>
  );
}
