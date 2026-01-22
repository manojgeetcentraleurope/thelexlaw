import { supabase } from '@/integrations/supabase/client';

type FirecrawlResponse<T = any> = {
  success: boolean;
  error?: string;
  data?: T;
};

type ScrapeOptions = {
  formats?: ('markdown' | 'html' | 'rawHtml' | 'links')[];
  onlyMainContent?: boolean;
  waitFor?: number;
};

export const firecrawlApi = {
  // Scrape a single URL for legal content
  async scrape(url: string, options?: ScrapeOptions): Promise<FirecrawlResponse> {
    const { data, error } = await supabase.functions.invoke('firecrawl-scrape', {
      body: { url, options },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return data;
  },

  // Scrape IPC section from IndiaCode
  async scrapeIPCSection(sectionNumber: string): Promise<FirecrawlResponse> {
    const url = `https://www.indiacode.nic.in/handle/123456789/2263/simple-search?query=section+${sectionNumber}`;
    return this.scrape(url, { formats: ['markdown'], onlyMainContent: true });
  },

  // Scrape CrPC section
  async scrapeCrPCSection(sectionNumber: string): Promise<FirecrawlResponse> {
    const url = `https://www.indiacode.nic.in/handle/123456789/1611/simple-search?query=section+${sectionNumber}`;
    return this.scrape(url, { formats: ['markdown'], onlyMainContent: true });
  },

  // Scrape bare act from IndiaCode
  async scrapeBareAct(actId: string): Promise<FirecrawlResponse> {
    const url = `https://www.indiacode.nic.in/handle/123456789/${actId}`;
    return this.scrape(url, { formats: ['markdown', 'links'], onlyMainContent: true });
  },

  // Scrape recent judgments from Supreme Court
  async scrapeRecentJudgments(): Promise<FirecrawlResponse> {
    const url = 'https://main.sci.gov.in/judgments';
    return this.scrape(url, { formats: ['markdown', 'links'], onlyMainContent: true });
  },

  // Scrape gazette notifications
  async scrapeGazette(): Promise<FirecrawlResponse> {
    const url = 'https://egazette.nic.in/';
    return this.scrape(url, { formats: ['markdown', 'links'], onlyMainContent: true });
  },
};
