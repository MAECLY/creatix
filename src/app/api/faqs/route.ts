import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FAQ, FAQLocalized } from '@/types/faq';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get('locale') || 'en';
  const category = searchParams.get('category');
  const homepageOnly = searchParams.get('homepage') === 'true';

  try {
    let query = supabase
      .from('faqs')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (category) {
      query = query.eq('category', category);
    }

    if (homepageOnly) {
      query = query.eq('show_on_homepage', true);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching FAQs:', error);
      return NextResponse.json(
        { error: 'Failed to fetch FAQs' },
        { status: 500 }
      );
    }

    // Transform to localized format
    const localizedFaqs: FAQLocalized[] = (data as FAQ[]).map((faq) => ({
      id: faq.id,
      category: faq.category,
      question: locale === 'es' ? faq.question_es : faq.question_en,
      answer: locale === 'es' ? faq.answer_es : faq.answer_en,
      display_order: faq.display_order,
      show_on_homepage: faq.show_on_homepage,
    }));

    return NextResponse.json(localizedFaqs);
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
