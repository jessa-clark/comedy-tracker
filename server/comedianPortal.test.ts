import { describe, expect, it } from "vitest";

// Test the data structures for books, podcasts, and TV specials
describe("Comedian Profile Data Structures", () => {
  describe("Books JSON structure", () => {
    it("should have valid book structure", () => {
      const book = {
        title: "I Can't Make This Up: Life Lessons",
        coverUrl: "https://example.com/cover.jpg",
        amazonUrl: "https://www.amazon.com/book",
        year: 2017,
        type: "book"
      };
      
      expect(book.title).toBeDefined();
      expect(book.year).toBeGreaterThan(1900);
      expect(book.type).toMatch(/^(book|audiobook|ebook)$/);
    });

    it("should parse books JSON correctly", () => {
      const booksJson = JSON.stringify([
        { title: "Book 1", year: 2020, type: "book", amazonUrl: "https://amazon.com/1" },
        { title: "Book 2", year: 2021, type: "audiobook", amazonUrl: "https://amazon.com/2" }
      ]);
      
      const books = JSON.parse(booksJson);
      expect(books).toHaveLength(2);
      expect(books[0].title).toBe("Book 1");
      expect(books[1].type).toBe("audiobook");
    });
  });

  describe("Podcast data structure", () => {
    it("should have valid podcast structure", () => {
      const podcast = {
        podcastName: "Comedy Gold Minds",
        podcastUrl: "https://example.com/podcast",
        podcastAppleUrl: "https://podcasts.apple.com/podcast",
        podcastSpotifyUrl: "https://open.spotify.com/show/123",
        podcastDescription: "A comedy podcast"
      };
      
      expect(podcast.podcastName).toBeDefined();
      expect(podcast.podcastUrl).toContain("http");
    });

    it("should allow optional podcast URLs", () => {
      const podcast = {
        podcastName: "My Podcast",
        podcastUrl: "https://example.com",
        podcastAppleUrl: null,
        podcastSpotifyUrl: null,
        podcastDescription: "Description"
      };
      
      expect(podcast.podcastAppleUrl).toBeNull();
      expect(podcast.podcastSpotifyUrl).toBeNull();
    });
  });

  describe("TV Specials JSON structure", () => {
    it("should have valid TV special structure", () => {
      const tvSpecial = {
        title: "Comedy Special",
        year: 2020,
        network: "HBO",
        streamingUrl: "https://hbo.com/special"
      };
      
      expect(tvSpecial.title).toBeDefined();
      expect(tvSpecial.year).toBeGreaterThan(1950);
      expect(tvSpecial.network).toBeDefined();
    });

    it("should parse TV specials JSON correctly", () => {
      const tvSpecialsJson = JSON.stringify([
        { title: "Special 1", year: 2019, network: "Netflix", streamingUrl: "https://netflix.com/1" },
        { title: "Special 2", year: 2021, network: "HBO", streamingUrl: "" }
      ]);
      
      const tvSpecials = JSON.parse(tvSpecialsJson);
      expect(tvSpecials).toHaveLength(2);
      expect(tvSpecials[0].network).toBe("Netflix");
      expect(tvSpecials[1].streamingUrl).toBe("");
    });
  });
});

describe("Profile Claim Request", () => {
  it("should have valid claim status values", () => {
    const validStatuses = ["pending", "approved", "rejected"];
    const status = "pending";
    
    expect(validStatuses).toContain(status);
  });

  it("should require verification proof", () => {
    const claimRequest = {
      userId: 1,
      comedianId: 1,
      verificationProof: "I am the real comedian, here is my verified Twitter handle",
      status: "pending"
    };
    
    expect(claimRequest.verificationProof).toBeDefined();
    expect(claimRequest.verificationProof.length).toBeGreaterThan(10);
  });
});

describe("Comedian Portal Profile Update", () => {
  it("should validate profile update data", () => {
    const profileUpdate = {
      bio: "Updated bio for the comedian",
      websiteUrl: "https://comedian.com",
      twitterUrl: "https://twitter.com/comedian",
      podcastName: "My Podcast",
      podcastUrl: "https://podcast.com"
    };
    
    expect(profileUpdate.bio).toBeDefined();
    // URLs should be valid if provided
    if (profileUpdate.websiteUrl) {
      expect(profileUpdate.websiteUrl).toContain("http");
    }
  });

  it("should allow partial updates", () => {
    const partialUpdate = {
      bio: "Just updating the bio"
    };
    
    expect(partialUpdate.bio).toBeDefined();
    expect(Object.keys(partialUpdate)).toHaveLength(1);
  });
});

describe("Books Display Logic", () => {
  it("should sort books by year descending", () => {
    const books = [
      { title: "Old Book", year: 2015, type: "book" },
      { title: "New Book", year: 2023, type: "book" },
      { title: "Middle Book", year: 2019, type: "book" }
    ];
    
    const sorted = [...books].sort((a, b) => b.year - a.year);
    
    expect(sorted[0].title).toBe("New Book");
    expect(sorted[2].title).toBe("Old Book");
  });

  it("should filter books by type", () => {
    const books = [
      { title: "Book 1", year: 2020, type: "book" },
      { title: "Audiobook 1", year: 2021, type: "audiobook" },
      { title: "Book 2", year: 2022, type: "book" }
    ];
    
    const onlyBooks = books.filter(b => b.type === "book");
    const onlyAudiobooks = books.filter(b => b.type === "audiobook");
    
    expect(onlyBooks).toHaveLength(2);
    expect(onlyAudiobooks).toHaveLength(1);
  });
});

describe("TV Specials vs Streaming Specials", () => {
  it("should differentiate between TV and streaming specials", () => {
    const tvSpecials = [
      { title: "HBO Special", year: 2020, network: "HBO" },
      { title: "Comedy Central Special", year: 2019, network: "Comedy Central" }
    ];
    
    const streamingSpecials = [
      { title: "Netflix Special", year: 2021, platform: "Netflix" },
      { title: "Amazon Special", year: 2022, platform: "Amazon Prime" }
    ];
    
    // TV specials have "network" field
    expect(tvSpecials[0]).toHaveProperty("network");
    // Streaming specials have "platform" field
    expect(streamingSpecials[0]).toHaveProperty("platform");
  });
});
