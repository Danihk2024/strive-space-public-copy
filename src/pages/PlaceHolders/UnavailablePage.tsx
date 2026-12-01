import Footer from '../../components/layout/Footer';
import {TriangleDashedIcon} from 'lucide-react';
import ModernNavbar from '../../components/layout/ModernNavbar';
function UnavailablePage() {
    return (
      <>
      <ModernNavbar />
      <div className="min-h-screen bg-[#0d0d1a]/50 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="flex items-start gap-4 mb-10 justify-center">
          <div className="bg-[#5227FF]/20 border border-[#5227FF]/30 rounded-xl p-3 shrink-0 mt-1">
            
            <h1 className='mx-auto text-center'>
            <TriangleDashedIcon className="w-6 h-6 text-[#5227FF] inline-block mb-1 mr-1" />
              Page is Unavailable Right Now!</h1>
          </div>
        </div>
    </div>  
    
    <Footer />
    </div>
      </>
    );
}
export default UnavailablePage;