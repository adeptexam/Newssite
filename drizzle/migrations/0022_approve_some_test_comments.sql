UPDATE public.post_comments SET status = 'approved' WHERE body IN (
  'धेरै राम्रो र तथ्यपरक समाचार। यस्तै विश्लेषण अझै आओस्।',
  'हाम्रो गाउँमा पनि यस्तै समस्या छ, रिपोर्टरले आइदिनुहोस्।',
  'उपयोगी जानकारीका लागि धन्यवाद।',
  'नयाँ प्रविधिको प्रयोगले सम्पादन सजिलो हुन्छ भने राम्रो।');
UPDATE public.post_comments SET status = 'rejected' WHERE body = 'यसको गोपनीयता नीति के छ?';