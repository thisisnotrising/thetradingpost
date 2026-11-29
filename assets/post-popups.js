/* ================================================================
   THE JUKEBOX AND THE BOOKSTAND · what they say, and how they move
   ================================================================ */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  /* PICTURES: each popup picture comes as AVIF (lighter) and WebP (for older browsers). AVIF_OK finds out, once, whether
     this browser can show AVIF (by trying a 1-pixel AVIF); pic() then gives the right file. */
  let AVIF_OK = false;
  const avifCheck = new Promise(res => { const i = new Image(); i.onload = () => res(AVIF_OK = i.width === 1); i.onerror = () => res(false);
    i.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAAGiAhoNCAyExlHh4Yhh5555oAAAJBAyRxgimo="; });
  const pic = p => typeof p === "string" ? p : (AVIF_OK && p.avif ? p.avif : p.webp);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- THE WORDS: change these, nothing else ---------- */
  const JUKEBOX = {
    kicker: "Trading Post Jukebox · 1",                      // the small line at the top of the card
    title: "Reading and Sipping",                            // the playlist,
    artist: "a playlist by John A. Nieves",                  //   who made it,
    line: "The Trading Post is open, come on in!",           //   and its line
    songs: [],                                               // the song list, when it arrives: ["Song · Artist", ...]
    // STAND-IN: John's publication. After he publishes (Dec 1, 10 AM ET = 8 AM MT), this becomes the post's own address.
    url: "https://johnanieves.substack.com",
    opens: Date.UTC(2026, 11, 1, 18, 11),                    // Dec 1, 2026, 11:11 AM Mountain = 18:11 UTC: the button goes live
    staging: false                                           // false on the real site (true shows it live now, for staging previews)
  };
  // The Bookstand's books. A STARTER SHELF from your own Newsstand and poster, until the real list arrives.
  // cover: its picture (AVIF and WebP); shape: width / height, if not the magazines' .773; cta: the button's word.
  const BOOKSTAND = [
    { title: "To Be Human: Season 1", author: "Kathi Eric Dalguntas", cover: { avif: "../assets/img/post/bookstand/cover-tbh-s1.avif", webp: "../assets/img/post/bookstand/cover-tbh-s1.webp" }, cta: "Read",
      url: "https://chiefabsurdistofficer.substack.com/p/what-it-is-to-be-human" },
    { title: "To Be Human: Season 2", author: "Garrett Rees", cover: { avif: "../assets/img/post/bookstand/cover-tbh-s2.avif", webp: "../assets/img/post/bookstand/cover-tbh-s2.webp" }, cta: "Read",
      url: "https://chiefabsurdistofficer.substack.com/p/s2-e1-fear-and-loathing-in-lake-powell" },
    { title: "To Be Human: Season 3", author: "Amanda Jane Lee", cover: { avif: "../assets/img/post/bookstand/cover-tbh-s3.avif", webp: "../assets/img/post/bookstand/cover-tbh-s3.webp" }, cta: "Read",
      url: "https://chiefabsurdistofficer.substack.com/p/s3-e1-shraddha" },
    { title: "To Be Human: Holiday Special", author: "Kathi Eric Dalguntas", cover: { avif: "../assets/img/post/bookstand/cover-tbh-holiday.avif", webp: "../assets/img/post/bookstand/cover-tbh-holiday.webp" }, cta: "Read",
      url: "https://chiefabsurdistofficer.substack.com/p/episode-1-oh-shit" },
    { title: "Come Here, Little Lamb", author: "Mat Bryant", cover: { avif: "../assets/img/post/bookstand/cover-lamb.avif", webp: "../assets/img/post/bookstand/cover-lamb.webp" }, shape: .667, cta: "Buy it",
      url: "https://www.amazon.com/Come-Here-Little-Lamb-Horror-ebook/dp/B0HQ2DCM7X?ref_=ast_author_mpb" },
    { title: "Poetic Drift", author: "Joel Lymneos", cover: { avif: "../assets/img/post/bookstand/cover-poetic-drift.avif", webp: "../assets/img/post/bookstand/cover-poetic-drift.webp" }, shape: .681, cta: "Buy it",
      url: "https://www.amazon.com/dp/B0HMFJL61C" }                     // (Nov 28) the storefront's Best Storyteller before Lamb
  ];
  // which book stands face-out on each side of the bookcase. The sides go round: 0 = the front-left side you see
  // first, 1 = the front-right, 2 and 3 the back two (the same shelves mirrored). Each side has its slots: side "a" one
  // (in the middle), side "b" two (high up, and a tall one at the bottom). A number = that book from BOOKSTAND;
  // null = the painted cover the set designer drew stays there.
  const FACES = [{ side: "a", books: [0] }, { side: "b", books: [1, 4] },
                 { side: "a", mirror: true, books: [2] }, { side: "b", mirror: true, books: [3, 5] }];
  const BS = {"W":1108,"H":1420,"TW":240,"TH":1080,"slots":{"a":[[35.78,51.57,31.99,10.93]],"b":[[23.88,19.44,36.73,11.88],[33.34,82.91,33.03,15.88]]},"sideBulbs":{"a":[[6.04,0.0],[72.5,0.28],[83.58,0.07],[83.75,0.97],[97.92,1.34],[72.92,1.67],[98.01,1.96],[3.79,2.87],[98.04,3.24],[34.03,2.95],[72.92,4.17],[27.29,3.8],[21.94,3.95],[59.38,4.49],[35.83,5.51],[30.63,5.69],[34.38,5.69],[3.8,5.99],[13.69,6.35],[27.5,6.44],[74.7,6.42],[38.07,6.72],[72.44,6.9],[18.47,7.11],[49.51,6.96],[76.75,7.02],[38.9,7.47],[46.67,7.64],[2.69,9.16],[17.33,9.6],[17.46,10.38],[37.26,12.07],[45.42,12.08],[41.85,12.58],[3.53,12.67],[44.24,12.42],[40.0,12.73],[45.09,13.02],[25.0,14.54],[9.15,15.74],[37.18,15.49],[42.53,15.82],[21.46,15.74],[31.67,15.84],[49.35,15.91],[62.77,15.92],[26.25,16.11],[99.25,16.15],[95.83,17.13],[19.48,17.09],[23.47,17.5],[3.1,17.69],[18.91,17.8],[36.46,18.38],[95.96,21.52],[33.75,19.95],[36.04,20.0],[2.29,20.19],[2.88,22.54],[34.17,22.96],[96.04,24.77],[95.88,28.04],[1.63,27.11],[4.07,27.07],[35.27,29.62],[95.83,30.56],[23.54,30.65],[35.42,30.74],[29.12,31.44],[1.53,31.48],[16.67,31.34],[21.94,31.42],[35.77,31.49],[50.95,31.57],[47.58,31.52],[63.15,31.66],[76.14,31.71],[99.38,31.81],[2.45,33.69],[95.83,35.46],[41.7,36.35],[49.79,35.56],[52.9,36.29],[2.22,36.34],[95.87,37.29],[52.92,38.1],[2.44,38.93],[2.1,43.51],[1.46,45.83],[42.67,46.91],[53.17,46.98],[27.67,47.74],[16.91,47.53],[20.44,47.61],[35.72,47.74],[31.35,47.66],[38.33,47.59],[49.1,47.75],[64.43,47.83],[85.91,48.06],[76.5,47.94],[98.33,48.01],[0.83,48.63],[3.41,48.64],[95.93,48.9],[1.52,51.7],[38.0,52.25],[52.46,53.8],[55.48,54.12],[56.73,54.29],[52.9,54.68],[63.75,54.31],[96.25,54.86],[63.54,55.32],[2.22,55.7],[61.88,55.46],[0.21,55.56],[61.79,55.82],[44.44,55.8],[49.79,56.02],[52.5,56.4],[63.54,55.74],[42.92,56.16],[44.44,56.42],[50.4,56.98],[55.17,56.65],[56.67,56.9],[59.31,57.13],[96.25,57.55],[56.03,57.55],[63.42,57.39],[52.92,57.69],[58.13,57.81],[60.42,57.69],[54.94,58.42],[56.53,59.05],[64.17,58.1],[52.71,58.24],[96.25,58.7],[63.12,58.52],[46.95,59.1],[60.62,58.89],[61.46,59.12],[1.82,59.57],[50.82,59.7],[59.17,59.4],[96.08,59.81],[57.57,59.92],[48.18,60.13],[59.58,60.09],[57.21,60.46],[62.29,60.28],[61.88,60.65],[54.03,61.64],[4.17,62.41],[38.33,62.45],[8.48,63.19],[65.0,62.59],[1.99,63.06],[27.31,63.36],[20.38,63.26],[48.51,63.35],[16.79,63.29],[32.93,63.31],[62.11,63.44],[45.0,63.33],[66.88,63.43],[83.75,63.7],[85.15,63.6],[88.66,63.64],[99.17,63.58],[33.1,66.27],[20.61,66.63],[35.21,66.76],[1.56,67.19],[17.29,67.13],[27.92,67.18],[57.29,67.04],[19.26,67.43],[31.47,68.76],[42.64,68.77],[26.88,69.12],[37.4,69.4],[65.12,69.31],[0.62,69.72],[73.94,69.72],[73.44,70.12],[0.93,70.46],[15.0,71.94],[6.88,72.5],[10.11,72.73],[5.08,72.98],[13.94,73.15],[42.29,72.92],[9.24,73.61],[5.74,73.47],[45.9,73.3],[51.44,73.46],[1.2,73.97],[47.82,74.13],[50.17,74.04],[5.21,74.07],[19.93,76.31],[14.88,76.79],[21.84,77.08],[1.28,77.08],[17.28,77.33],[28.25,79.11],[30.03,79.59],[35.54,79.52],[19.17,79.89],[23.12,79.91],[41.12,79.98],[48.99,79.98],[61.76,80.03],[75.83,80.09],[83.75,80.14],[87.34,80.16],[99.22,80.13],[7.29,80.28],[35.14,80.34],[33.08,80.7],[14.76,82.34],[20.25,82.39],[1.38,83.0],[12.28,83.06],[16.38,83.05],[8.8,83.59],[53.75,83.75],[58.33,83.8],[63.43,83.84],[9.79,84.26],[0.18,87.06],[2.14,87.14],[43.15,89.69],[1.16,90.69],[48.45,91.02],[48.96,92.22],[42.18,92.61],[48.33,93.94],[1.0,94.99],[48.24,95.1],[30.83,95.09],[42.03,95.51],[54.1,97.04],[55.58,97.02],[48.42,98.09],[54.0,98.19],[63.67,98.22],[47.29,98.43],[72.08,98.52],[33.12,98.61],[47.29,98.61],[50.21,98.61],[51.67,98.61],[54.17,98.52],[57.99,98.63],[63.12,98.61],[0.14,98.73],[1.11,98.95],[40.98,99.16],[27.13,99.2],[30.21,99.14],[81.43,99.27],[32.92,99.26],[75.56,99.46],[86.9,99.53],[98.81,99.59]],"b":[[9.38,0.0],[11.67,0.83],[95.0,0.2],[74.58,0.56],[74.58,1.48],[4.58,1.48],[11.67,2.41],[74.54,2.69],[11.67,4.4],[44.58,3.61],[45.0,4.21],[94.58,7.18],[11.67,7.27],[95.75,7.89],[11.67,10.28],[5.0,13.24],[11.67,13.84],[88.33,13.98],[11.67,15.0],[54.75,15.22],[45.0,15.31],[70.42,15.46],[82.22,15.43],[86.25,15.6],[81.25,16.0],[84.88,15.87],[89.79,15.89],[20.85,16.16],[31.95,16.13],[36.67,16.02],[44.38,16.11],[54.9,16.08],[62.38,16.03],[1.01,16.32],[3.33,16.27],[9.13,16.21],[12.5,16.16],[95.89,16.55],[19.38,16.67],[11.67,17.27],[86.25,18.75],[96.22,19.39],[86.25,19.26],[11.67,19.49],[95.0,19.93],[11.67,20.69],[51.04,21.02],[44.17,21.57],[11.67,22.04],[86.25,21.85],[44.5,22.28],[50.62,22.59],[55.17,22.94],[11.67,23.47],[26.22,23.21],[50.14,23.14],[5.0,23.7],[37.22,23.58],[95.98,24.39],[41.67,23.94],[43.12,24.17],[41.81,24.32],[5.0,25.28],[11.67,26.3],[96.22,28.39],[86.67,30.93],[71.04,31.2],[36.46,31.39],[48.96,31.3],[86.5,31.44],[16.67,31.48],[49.9,31.87],[62.26,31.76],[71.19,31.67],[81.58,31.65],[90.19,31.61],[36.54,31.92],[55.62,31.76],[59.1,31.7],[0.88,32.1],[9.17,31.98],[19.54,31.99],[22.5,31.88],[32.29,31.85],[96.43,32.49],[21.25,32.41],[52.08,34.54],[64.17,34.58],[54.55,35.42],[67.97,35.9],[96.48,36.31],[63.54,36.2],[15.56,36.33],[18.84,36.5],[65.97,36.5],[70.69,36.49],[42.57,37.79],[53.25,38.11],[38.05,38.51],[27.09,38.64],[32.5,38.84],[32.21,39.46],[37.5,39.21],[27.81,39.38],[74.17,39.44],[28.33,39.72],[71.88,39.72],[95.42,39.68],[96.72,40.27],[78.49,40.27],[12.71,40.46],[47.71,40.79],[55.35,40.66],[14.37,41.06],[12.08,41.0],[52.92,41.08],[53.07,41.92],[67.5,42.18],[96.75,43.63],[19.25,43.73],[97.61,46.6],[26.88,46.94],[95.42,47.45],[30.52,47.31],[26.79,47.69],[83.12,47.41],[62.93,48.03],[90.76,47.79],[93.56,47.76],[55.51,48.02],[71.53,48.02],[81.82,47.91],[2.04,48.24],[9.13,48.22],[20.26,48.19],[23.4,48.15],[34.57,48.12],[39.34,48.12],[45.69,48.27],[49.89,48.24],[71.46,48.43],[83.33,48.33],[97.37,50.6],[42.5,50.52],[45.0,50.88],[35.83,51.16],[34.44,51.65],[35.0,54.31],[97.7,54.61],[97.5,57.66],[97.51,59.65],[40.42,61.81],[45.08,62.8],[35.62,62.87],[97.86,63.02],[46.04,63.06],[82.01,63.45],[87.17,63.4],[62.83,63.68],[71.83,63.53],[91.11,63.42],[2.21,63.8],[20.13,63.76],[34.0,63.7],[38.12,63.61],[50.2,63.65],[56.17,63.6],[9.46,63.84],[13.04,63.78],[83.75,63.98],[12.08,64.72],[97.94,67.15],[19.92,67.6],[27.83,67.52],[96.67,72.31],[98.14,72.76],[30.0,76.62],[29.89,78.21],[98.13,78.43],[27.71,78.15],[12.08,79.17],[29.58,79.31],[20.62,79.44],[38.54,79.54],[45.42,79.54],[87.57,79.86],[18.75,79.63],[24.38,79.63],[82.84,80.05],[63.15,80.21],[91.11,79.88],[2.58,80.28],[10.96,80.28],[20.85,80.22],[33.33,80.15],[36.45,80.26],[39.17,80.09],[50.49,80.14],[56.25,80.08],[60.21,80.0],[88.12,80.6],[34.58,80.74],[12.08,81.39],[98.19,82.86],[36.04,84.01],[97.88,86.99],[55.62,87.04],[56.88,87.27],[51.46,87.55],[49.86,87.72],[12.08,88.56],[56.46,88.52],[57.33,88.85],[49.52,89.32],[51.46,89.54],[45.42,89.81],[53.15,89.83],[49.17,90.14],[50.0,90.32],[53.26,90.43],[52.03,90.78],[98.17,90.92],[56.67,90.88],[51.58,91.17],[49.95,91.55],[52.29,91.62],[46.7,91.89],[49.36,92.2],[53.54,92.5],[41.88,92.59],[49.92,92.7],[51.71,93.65],[56.46,93.75],[43.96,93.98],[98.14,94.65],[43.96,95.28],[44.38,95.79],[55.56,95.9],[12.08,97.41],[94.79,98.01],[12.08,98.19],[35.83,98.27],[98.26,98.55],[81.88,98.43],[22.92,98.61],[28.36,98.63],[35.7,98.62],[49.71,98.58],[15.0,98.7],[20.21,98.7],[62.58,99.11],[89.38,98.97],[92.5,98.7],[94.01,99.03],[6.67,99.21],[9.78,99.42],[11.88,99.17],[1.88,99.35],[55.13,99.3],[2.63,99.53]]},"corner":[50.542,14.085,90.845],"span":[35.199,64.621],"topper":[34.296,2.535,31.408,12.535],"setBulbs":[[28.73,0.1],[87.61,0.42],[75.06,0.66],[25.41,0.42],[25.54,0.69],[72.99,0.63],[88.94,0.67],[26.04,0.77],[73.05,0.97],[16.43,0.95],[91.52,1.09],[88.4,1.2],[72.82,1.54],[83.75,1.58],[22.97,1.73],[3.75,2.01],[22.65,2.01],[2.45,2.31],[20.94,2.22],[23.65,2.22],[87.77,2.46],[20.85,2.68],[88.31,2.54],[22.79,3.12],[23.16,2.72],[87.5,2.78],[77.31,3.04],[88.37,3.06],[3.34,3.13],[24.17,3.19],[24.95,3.1],[76.97,3.51],[24.31,3.54],[26.84,3.59],[28.05,4.04],[85.33,3.8],[83.75,4.13],[9.12,4.23],[27.68,4.18],[9.6,4.31],[27.62,4.47],[75.09,4.67],[5.42,4.54],[22.37,4.88],[13.63,4.89],[21.39,4.82],[20.13,4.96],[9.85,5.21],[10.48,5.47],[21.59,5.4],[20.91,5.72],[85.7,6.13],[9.79,6.02],[83.9,6.04],[9.77,6.32],[10.29,6.23],[78.97,6.37],[10.42,6.37],[9.57,6.58],[10.2,6.58],[9.79,6.97],[95.64,6.92],[9.97,7.25],[10.97,7.39],[22.46,7.59],[84.97,7.43],[10.56,7.81],[89.31,7.92],[14.11,8.34],[15.43,8.13],[85.66,8.35],[15.82,8.22],[9.82,8.68],[82.15,8.75],[74.65,8.93],[10.33,8.84],[27.77,9.24],[74.64,9.44],[92.46,10.32],[99.82,10.32],[22.58,10.7],[0.55,10.96],[13.92,10.85],[17.92,10.67],[2.11,10.83],[11.51,10.85],[10.16,11.22],[4.06,11.23],[98.12,11.49],[86.17,11.72],[97.61,11.48],[1.71,11.65],[10.11,11.62],[82.24,12.0],[74.61,12.12],[9.87,12.16],[97.97,12.29],[93.55,12.85],[97.83,12.78],[22.48,13.51],[10.65,13.42],[99.19,13.38],[91.67,13.79],[98.65,13.7],[10.36,13.91],[1.55,14.12],[93.59,14.3],[97.61,13.98],[99.21,14.14],[18.5,14.12],[13.99,14.31],[74.75,14.54],[81.36,14.37],[99.42,14.54],[97.83,14.72],[99.24,15.0],[4.15,15.39],[13.7,15.78],[86.02,15.77],[22.2,15.95],[98.51,16.02],[22.19,16.41],[81.76,16.23],[98.33,16.44],[99.37,16.41],[93.6,17.31],[2.36,17.6],[81.92,17.91],[10.38,18.19],[99.55,18.35],[99.71,19.05],[13.99,19.26],[99.03,19.08],[86.52,19.66],[99.37,19.72],[2.41,20.07],[2.62,20.14],[9.75,20.3],[1.53,20.58],[99.01,20.53],[98.8,21.06],[99.24,21.04],[93.16,21.39],[2.62,21.3],[13.54,22.32],[99.37,22.08],[10.2,22.45],[99.08,23.35],[2.14,22.84],[86.0,23.49],[98.64,23.37],[99.73,23.13],[93.57,24.51],[98.75,24.74],[9.83,25.25],[93.86,25.04],[99.28,25.42],[2.23,26.79],[99.74,26.93],[93.73,27.55],[2.19,27.14],[9.84,27.7],[2.62,28.18],[93.68,28.59],[99.01,28.56],[93.59,28.98],[98.92,28.98],[98.83,29.61],[2.62,29.75],[98.67,30.23],[2.71,30.39],[93.86,30.67],[93.9,31.33],[2.68,31.93],[2.75,34.84],[2.05,35.96],[2.98,35.85]]};                                  // the set's measurements (bs/bookstand.json)
  // the jukebox's wall (jb2/make_wall.py): the walk-up view of the room's own wall, and where everything on it is
  const JB2 = {"W":2508,"H":3108,"renderH":2508,"stage":[906,1294,664.9,976.2],"stageBulbs":[[25.75,79.09],[79.62,89.27],[74.81,79.07],[25.4,89.24],[29.63,38.93],[21.43,79.12],[13.87,78.48],[35.7,33.07],[29.04,77.11],[74.85,77.3],[79.83,79.12],[22.2,77.26],[13.72,35.85],[23.66,11.07],[75.83,89.17],[12.01,29.15],[97.06,63.0],[28.33,45.31],[45.45,54.04],[95.44,36.59],[93.4,14.14],[98.21,17.28],[67.78,39.47],[66.25,84.44],[57.6,89.43],[32.76,39.52],[22.07,89.24],[85.93,33.36],[20.13,12.94],[70.28,10.84],[38.13,33.09],[33.55,15.23],[98.04,14.16],[96.81,22.47],[96.34,32.91],[61.56,37.93],[16.56,25.19],[9.56,33.12],[94.03,22.4],[97.76,36.37],[93.62,17.21],[72.0,77.11],[96.18,30.36],[42.16,54.36],[92.72,19.6],[79.49,15.47],[52.26,38.06],[34.07,72.34],[95.95,14.75],[21.11,14.28],[20.21,19.76],[9.74,0.65],[96.15,68.6],[11.9,20.19],[94.33,30.18],[88.95,26.79],[71.29,38.93],[93.62,27.74],[76.47,12.75],[40.08,89.33],[99.49,12.45],[90.11,28.44],[86.4,25.97],[81.14,14.61],[86.28,36.64],[11.57,36.64],[21.08,45.28],[8.97,22.93],[29.77,9.6],[17.8,15.35],[94.3,32.88],[96.98,12.45],[74.4,18.13],[97.83,27.45],[84.01,27.29],[25.34,19.0],[26.73,6.27],[26.17,42.23],[14.52,19.53],[84.87,15.64],[83.32,24.84],[99.64,33.7],[84.27,38.99],[75.27,16.8],[23.91,23.15],[9.38,30.94],[67.23,7.58],[74.3,39.39],[12.64,17.29],[79.49,37.54],[74.15,11.41],[15.74,10.82],[15.05,27.44],[28.62,8.12],[81.47,28.16],[77.68,37.47],[64.82,5.75],[61.15,34.28],[18.41,39.26],[65.24,9.86],[25.39,14.99],[85.74,17.17],[24.27,15.98],[16.84,19.59],[95.92,28.35],[79.81,39.4],[91.72,18.18],[74.32,45.16],[6.72,27.45],[2.91,7.24],[85.83,82.53],[50.46,81.88],[59.33,47.02],[6.5,65.04],[54.59,36.31],[10.03,17.19],[23.79,9.78],[14.68,72.43],[94.6,34.76],[33.74,7.26],[17.61,28.61],[13.23,39.44],[91.4,24.62],[84.08,18.41],[13.82,75.05],[82.3,10.36],[79.54,45.26],[77.98,39.39],[13.76,69.46],[21.16,42.31],[7.67,75.09],[70.06,5.5],[66.57,5.32],[50.53,77.52],[28.14,16.29],[68.14,4.69],[20.96,38.79],[79.88,12.35],[67.94,9.79],[2.14,67.88],[79.36,22.43],[51.32,3.27],[13.75,41.29],[3.73,64.11],[47.58,36.88],[39.69,67.85],[6.58,66.35],[74.67,42.24],[62.09,5.47],[36.0,6.32]],"wallBulbs":[[59.335,15.223],[73.739,16.932],[57.974,38.192],[90.752,61.909],[12.209,38.559],[34.518,12.528],[79.958,12.214],[99.186,12.351],[9.672,37.658],[91.552,11.82],[64.362,16.615],[55.762,16.49],[92.103,20.68],[24.442,16.86],[0.957,11.896],[70.187,17.641],[97.48,16.493],[89.055,17.181],[63.317,17.069],[51.635,12.42],[30.662,38.369],[99.382,15.38],[94.851,42.668],[67.511,39.034],[63.648,16.306],[19.166,42.383],[96.352,15.814],[12.877,41.706],[12.442,42.927],[96.323,11.659],[88.145,44.899],[73.126,38.419],[3.11,38.932],[93.301,38.884],[8.461,41.645],[76.236,39.141],[86.045,50.458],[75.778,17.584],[69.232,16.366],[97.813,12.455],[86.779,47.289],[64.596,12.338],[36.031,12.231],[23.812,42.924],[90.815,12.387],[82.16,11.285],[71.312,39.591],[48.17,39.404],[75.897,15.846],[27.335,11.769],[97.967,12.05],[91.313,42.075],[68.521,11.461],[62.556,11.937],[57.863,39.266],[21.232,16.2],[8.259,42.916],[95.913,42.6],[50.758,13.369],[39.641,38.224],[11.979,38.123],[99.742,56.469],[46.445,39.902],[29.844,16.683],[15.51,42.736],[8.712,11.719],[92.478,16.25],[45.315,15.283],[11.435,38.237],[98.878,57.924],[96.848,15.335],[96.388,20.792],[93.169,56.446],[85.758,40.169],[74.03,38.792],[8.896,16.343],[2.711,13.007],[98.668,57.574],[98.419,57.026],[50.6,11.728],[43.251,15.656],[21.007,41.873],[90.744,51.365],[90.582,52.272],[88.095,38.342],[87.012,39.125],[37.54,14.559],[30.562,18.629],[12.018,41.705],[99.382,56.95],[94.053,54.183],[87.987,39.148],[83.423,13.192],[75.452,16.452],[58.844,37.681],[48.821,11.767],[26.415,20.711],[15.67,41.879],[67.296,11.788],[47.787,38.079],[37.491,11.692],[30.78,39.311],[52.019,12.68],[8.385,15.09],[86.638,46.607],[85.666,56.918],[65.65,21.059],[88.796,44.345],[79.154,16.387],[40.506,15.319],[36.968,14.355],[25.845,19.279],[0.12,38.144],[92.564,20.093],[92.45,37.908],[89.055,65.042],[76.728,37.597],[39.947,38.642],[59.386,11.796],[26.077,43.3],[98.804,39.768],[98.41,15.384],[97.121,12.304],[85.813,60.608],[31.978,11.592],[97.693,50.673],[88.139,43.832],[80.399,21.113],[61.148,17.317],[17.597,13.095],[1.781,67.321],[96.787,16.395],[96.457,38.247],[93.911,22.068],[86.33,40.449],[77.362,40.864],[32.957,12.404],[27.459,16.231],[3.276,37.773],[93.025,37.444],[71.639,38.178],[3.284,17.515],[95.813,56.21],[89.217,38.975],[81.98,11.695],[41.821,38.992],[7.947,38.6],[7.209,58.466],[3.04,39.435],[98.857,15.626],[93.64,39.254],[91.883,38.616],[90.814,54.106],[85.092,50.038],[68.35,39.634],[50.088,40.448],[47.681,12.18],[46.643,19.382],[97.01,37.725],[93.649,20.978],[84.264,57.1],[81.15,37.13],[79.444,13.928],[48.974,39.831],[70.262,11.272],[69.921,11.551],[61.603,11.459],[48.271,11.961],[20.847,14.967],[90.036,41.585],[84.203,50.425],[45.61,14.505],[14.445,38.578],[11.38,15.321],[90.445,39.932],[41.627,40.114],[93.877,53.259],[91.786,40.145],[48.427,12.924],[38.138,41.264],[99.079,52.521],[80.464,11.784],[72.695,41.332],[71.777,17.434],[55.482,41.264],[37.705,17.875],[18.162,11.277],[99.601,57.851],[98.565,37.61],[90.191,37.733],[88.437,39.888],[85.925,51.271],[85.128,57.722],[69.531,15.354],[26.419,38.057],[2.149,22.172],[88.461,43.333],[86.658,49.755],[81.205,14.965],[55.13,37.784],[47.189,38.272],[46.312,13.224],[40.269,11.781],[24.039,41.657],[16.205,37.738],[99.508,14.168],[99.477,17.557],[94.697,57.28],[74.373,18.34],[60.845,13.658],[21.988,21.369],[57.311,38.124],[43.474,16.195],[30.968,11.208],[98.477,40.199],[88.131,20.034],[85.583,50.672],[64.294,38.642],[26.041,14.683],[12.367,22.56],[97.674,56.456],[95.481,37.527],[91.649,55.37],[94.095,56.828],[86.264,37.613],[85.436,39.12],[84.888,49.453],[82.507,41.455],[76.568,11.272],[43.561,40.364],[19.572,49.61],[18.298,24.441],[92.56,38.346],[92.203,54.197],[91.77,56.236],[88.073,42.624],[87.532,38.985],[86.006,21.841],[57.129,16.114],[31.213,65.519],[18.419,38.688],[15.776,33.601],[84.762,38.444],[72.277,37.406],[49.061,38.907],[98.67,54.983],[84.817,44.032],[73.647,12.625],[61.098,40.937],[57.835,19.836],[45.843,12.79],[65.73,37.725],[58.132,12.4],[33.705,17.038],[4.979,19.767],[0.992,37.938],[87.761,43.451],[29.727,11.68],[29.121,20.086],[21.496,20.97],[95.009,18.522],[90.715,53.211],[90.26,42.584],[87.303,38.508],[78.966,12.322],[77.293,37.902],[65.954,21.6],[65.032,41.908],[57.117,38.91],[40.617,38.621],[30.512,40.255],[6.368,17.743],[5.21,67.865],[99.736,53.991],[99.072,54.632],[98.616,12.561],[88.788,19.923],[59.4,37.877],[23.416,37.915],[87.323,45.368],[85.067,51.014],[76.61,44.132],[48.797,37.645],[95.299,14.971],[80.708,15.339],[75.651,38.813],[48.879,13.252],[36.498,14.224],[19.951,22.303],[94.729,18.095],[89.254,41.586],[75.53,20.31],[66.915,16.088],[65.969,39.093],[63.532,15.496],[41.295,12.109],[12.13,19.893],[96.754,19.009],[57.656,16.291],[52.74,22.523],[23.86,38.263],[21.537,42.357],[99.781,51.705],[96.265,40.176],[85.553,58.399],[80.699,13.976],[79.745,21.268],[70.118,41.065],[21.987,37.076],[5.682,68.758],[3.596,13.761],[1.687,24.041],[1.469,44.042],[94.285,40.782],[87.019,44.239],[80.038,15.166],[60.932,14.473],[39.241,37.922],[34.636,42.557],[32.202,63.239]],"flames":[[2.791,70.238],[5.024,70.849],[32.217,70.656],[35.088,71.3],[76.316,61.068]],"pendants":[[93.979,46.364],[92.065,48.616],[98.206,47.394]],"phone":{"x":490,"w":1500},"garlandTop":1298,"body":[94.8,158.4,473.9,771.0],"parts":{"coin":[275.9,483.8,116.0,50.9],"plate":[268.8,478.2,130.2,62.2],"strips":[222.1,396.1,223.5,67.9],"bar":[319.7,384.8,28.3,89.1],"btnL":[216.5,489.5,39.6,39.6],"btnR":[411.7,489.5,39.6,39.6],"jewel":[301.3,683.3,62.2,62.2]},"hints":{"coin":[333.9,537.6],"strips":[333.9,466.9],"disc":[317.6,488.1]},"record":[41.28,35.22,17.45,2.03],"tubes":[[17.02,45.65,11.7,28.99],[71.7,45.65,11.7,28.99]]}, JB_WALL = { wide: { avif: "../assets/img/post/jukebox/jb-wall.avif", webp: "../assets/img/post/jukebox/jb-wall.webp" }, phone: { avif: "../assets/img/post/jukebox/jb-wall-phone.avif", webp: "../assets/img/post/jukebox/jb-wall-phone.webp" } };
  const JB = { W: JB2.stage[2], H: JB2.stage[3], bulbs: JB2.stageBulbs, tubes: JB2.tubes, record: JB2.record };
  const BS_IMG = { a: { avif: "../assets/img/post/bookstand/bs-side-a.avif", webp: "../assets/img/post/bookstand/bs-side-a.webp" }, b: { avif: "../assets/img/post/bookstand/bs-side-b.avif", webp: "../assets/img/post/bookstand/bs-side-b.webp" }, topper: { avif: "../assets/img/post/bookstand/bs-topper.avif", webp: "../assets/img/post/bookstand/bs-topper.webp" } };
  // the Bookstand's wall (bs2/make_wall.py): the walk-up view of the room's own black wall, and where everything is
  const BS2 = {"W":2508,"H":2964,"renderH":2508,"set":[635.0,1484.8,672.7,862.1],"body":[840.5,1506.6,269.1,761.4],"wallBulbs":[[24.741,13.502],[72.081,36.721],[73.325,22.301],[9.51,57.085],[93.421,20.051],[97.858,13.886],[24.92,13.972],[2.572,13.85],[36.257,12.596],[93.122,20.53],[15.595,32.507],[3.74,19.389],[95.905,21.173],[93.611,21.002],[15.012,22.217],[1.175,49.539],[95.827,20.104],[20.225,62.382],[5.801,64.71],[57.052,14.247],[18.749,47.155],[29.41,22.316],[0.603,10.534],[34.729,13.242],[19.537,21.137],[88.138,38.883],[75.558,13.445],[70.544,29.489],[19.438,54.791],[0.419,11.718],[29.772,26.591],[2.472,64.811],[67.211,22.091],[19.697,63.58],[1.202,64.032],[23.212,13.568],[0.44,64.849],[19.374,58.211],[7.516,64.642],[2.534,36.673],[85.116,19.853],[16.726,48.296],[67.163,26.473],[55.999,32.127],[16.128,37.534],[16.056,36.359],[2.962,40.254],[93.697,18.579],[69.526,26.895],[20.279,61.767],[2.286,51.968],[1.861,61.527],[25.288,15.657],[7.516,36.808],[16.678,58.256],[14.746,64.879],[14.125,64.378],[7.965,37.614],[7.675,19.855],[15.3,39.51],[12.129,40.007],[55.941,21.12],[11.59,41.7],[43.429,14.663],[38.955,24.393],[18.6,45.142],[74.485,14.857],[73.717,22.976],[67.205,21.323],[28.926,15.345],[9.667,39.027],[4.909,17.107],[20.231,51.853],[19.524,45.794],[1.396,56.579],[98.362,17.657],[12.38,47.993],[10.666,38.58],[4.855,20.066],[68.276,12.702],[18.142,24.663],[62.606,12.286],[62.114,19.898],[23.801,13.763],[12.087,40.506],[98.262,13.502],[85.563,19.439],[56.858,13.698],[43.865,14.41],[15.504,38.355],[7.237,61.893],[2.854,37.377],[0.429,32.34],[33.402,12.787],[20.507,53.075],[16.417,25.064],[11.061,39.906],[9.018,11.114],[83.593,19.113],[83.586,13.18],[59.614,13.331],[42.384,16.43],[41.268,13.895],[20.002,61.063],[16.63,60.432],[7.158,20.578],[94.076,17.763],[65.989,41.996],[20.643,58.924],[20.441,73.201],[11.213,42.095],[8.122,14.227],[7.742,18.83],[4.231,52.029],[92.84,13.756],[18.942,45.833],[18.785,62.142],[13.656,30.786],[8.234,64.069],[6.905,24.192],[6.318,12.108],[2.783,62.874],[63.756,18.2],[29.837,23.134],[16.951,19.72],[16.288,19.906],[5.443,35.307],[98.263,33.917],[73.904,23.617],[19.923,59.503],[12.841,45.755],[42.625,29.2],[20.652,44.96],[20.32,20.455],[19.637,19.416],[7.733,20.61],[73.583,26.328],[66.245,20.571],[29.301,21.174],[10.064,38.315],[5.702,14.507],[5.09,20.726],[2.525,62.067],[91.627,11.1],[40.092,17.69],[23.181,27.215],[3.206,33.509],[0.306,48.729],[84.194,15.491],[70.102,14.243],[67.085,23.026],[57.629,20.333],[21.887,15.593],[16.848,21.516],[78.691,19.626],[55.952,19.601],[26.168,12.531],[15.794,46.53],[4.004,23.324],[3.618,21.786],[3.103,12.511],[18.878,14.75],[14.897,64.402],[98.876,13.104],[93.546,22.586],[90.646,11.446],[85.585,17.957],[44.781,13.675],[19.072,68.078],[18.501,11.547],[17.336,51.792],[5.522,38.411],[3.129,37.742],[93.411,28.012],[42.366,28.42],[41.603,13.585],[32.633,19.309],[20.351,44.352],[75.1,20.209],[65.809,17.088],[63.728,19.534],[53.921,11.077],[18.225,62.31],[14.149,65.1],[13.108,27.834],[17.36,54.845],[16.69,14.46],[8.198,16.999],[7.852,22.633],[73.943,20.327],[57.69,23.055],[57.396,13.563],[33.279,23.687],[22.149,14.828],[11.344,49.949],[7.261,51.714],[3.644,26.445],[0.982,59.156],[0.164,64.228],[34.179,16.199],[29.752,19.34],[21.59,15.041],[19.729,44.575],[13.357,64.398],[67.215,31.098],[55.52,16.806],[16.966,17.223],[30.302,17.927],[28.9,14.69],[23.126,21.551],[1.34,48.725],[76.156,17.088],[13.753,12.13],[12.737,23.647],[7.895,21.519],[66.218,18.949],[43.29,15.115],[15.117,36.381],[5.803,62.186],[5.724,61.156],[95.811,23.384],[94.927,18.753],[89.257,12.878],[86.597,11.789],[75.791,11.693],[72.364,19.022],[72.089,19.48],[40.253,31.424],[33.581,19.899],[7.129,24.71],[4.884,61.482],[4.758,47.121],[97.883,15.464],[95.854,19.117],[78.053,25.708],[73.545,19.956],[62.246,42.627],[38.596,27.26],[16.927,53.937],[15.823,39.918],[12.041,11.235],[7.097,19.062],[3.257,38.616],[98.599,49.438],[38.498,18.071],[32.35,23.156],[19.914,57.205],[19.493,43.147],[13.253,39.312],[9.988,40.908],[9.541,45.224],[6.862,34.217],[74.753,19.846],[33.18,28.558],[20.311,19.394],[20.062,53.318],[19.996,17.932],[17.024,20.269],[12.628,44.996],[7.69,59.923],[5.011,52.823],[97.145,17.377],[65.1,11.626],[58.227,17.164],[19.809,55.379],[18.689,57.718],[16.853,49.47],[9.724,11.42],[5.369,64.193],[3.734,25.903],[2.769,11.725],[0.338,60.37],[0.319,39.322],[95.397,12.669],[44.856,19.001],[42.681,17.592],[32.795,24.308],[21.406,12.128],[20.13,18.679],[95.903,22.095],[93.518,31.078],[62.059,22.456],[19.43,46.371],[18.764,49.366],[6.36,41.71],[83.601,20.955],[67.175,30.466],[62.802,21.486],[19.586,66.828],[15.092,46.086],[13.07,34.695],[5.203,14.602],[73.809,15.625],[58.691,19.888],[42.347,19.162],[12.577,27.352],[0.428,36.913],[78.899,20.195],[73.764,31.025],[67.892,43.134]],"flames":[[10.167,63.63],[11.842,63.495],[94.537,77.53],[97.847,77.8]],"pendants":[[4.864,49.089],[11.443,51.484]],"phone":{"x":225,"w":1500}}, BS_WALL = { wide: { avif: "../assets/img/post/bookstand/bs-wall.avif", webp: "../assets/img/post/bookstand/bs-wall.webp" }, phone: { avif: "../assets/img/post/bookstand/bs-wall-phone.avif", webp: "../assets/img/post/bookstand/bs-wall-phone.webp" } };

  /* ---------- opening and closing ---------- */
  /* WALKING UP: before a popup opens, the room glides toward the thing you picked (the room's picture moves so the
     jukebox or the Bookstand comes to the middle of the screen, and grows), so you arrive at it rather than jump.
     Closing it, the room glides back: you step back. Every way in (the spot in the room, the phone directory) takes
     the same path. */
  /* (Nov 28) ONE CONTINUOUS MOVE: the popup is opened first, unseen (class "arriving"), so we know exactly where the
     jukebox or the Bookstand will stand on the screen in it (TARGETS). The room then glides until its own jukebox or
     Bookstand is that size, in that place, and the popup cross-fades in over it: the same thing, now straight on.
     Closing: the popup fades out while the room glides back. */
  const SPOTS = { juke: ".s-jukebox", books: ".s-books" };
  const TARGETS = { juke: "jb-target", books: "bs-target" }, WORLDS = { juke: "jb-world", books: "bs-world" };
  let walked = null;
  function walkUp(name, pop) {
    const spot = document.querySelector(SPOTS[name]), art = spot && spot.closest(".art");
    const arrive = () => { if (pop) { pop.classList.remove("arriving"); pop.dispatchEvent(new Event("arrived")); } };
    if (!art || reduce) { arrive(); return Promise.resolve(); }
    const r = spot.getBoundingClientRect();
    const ox = spot.offsetLeft + spot.offsetWidth / 2, oy = spot.offsetTop + spot.offsetHeight / 2;
    const tEl = $(TARGETS[name]), t = tEl && pop && pop.open ? tEl.getBoundingClientRect() : null;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    // the room's piece grows to the popup's size and moves onto it (or, with nothing to measure, to the middle, 2.4x)
    const k = t && t.height ? Math.max(1, t.height / r.height) : 2.4;
    let dx = (t ? t.left + t.width / 2 : innerWidth / 2) - cx, dy = (t ? t.top + t.height / 2 : innerHeight / 2) - cy;
    // keep the picture covering the screen as it grows: on a phone the picture is only the middle of the room, so a
    // spot near or past its edge is glided toward, not centred (dx, dy kept between the picture's edges)
    const p = (art.querySelector("picture img") || art.querySelector("img") || art).getBoundingClientRect();
    const fit = (d, c, lo, hi, size) => Math.min(-(c + k * (lo - c)), Math.max(size - (c + k * (hi - c)), d));
    dx = fit(dx, cx, p.left, p.right, innerWidth); dy = fit(dy, cy, p.top, p.bottom, innerHeight);
    art.style.transformOrigin = `${ox}px ${oy}px`;
    art.style.transition = "transform .8s cubic-bezier(.4,0,.6,1), filter .8s";
    art.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`; art.style.filter = "brightness(1.08)";
    walked = art;
    // THE MATCH CUT: where the room can't slide any further (its picture's edge), its piece stops short of the popup's.
    // So the popup's wall starts exactly where the room's piece landed, fades in over it, and then settles into place:
    // one camera move, never a jump.
    const world = $(WORLDS[name]);
    if (t && world) {
      const wr = world.getBoundingClientRect(), m = r.height * k / t.height;
      const ex = cx + dx - (t.left + t.width / 2), ey = cy + dy - (t.top + t.height / 2);
      world.style.transition = "none"; world.style.transformOrigin = `${t.left + t.width / 2 - wr.left}px ${t.top + t.height / 2 - wr.top}px`;
      world.style.transform = `translate(${ex}px, ${ey}px) scale(${m})`;
    }
    return new Promise(res => setTimeout(() => {
      arrive();
      if (world) { void world.offsetWidth; world.style.transition = "transform .75s cubic-bezier(.3,.6,.25,1)"; world.style.transform = "";
        setTimeout(() => { world.style.transition = ""; world.style.transformOrigin = ""; }, 800); }
      setTimeout(res, 500);
    }, 620));
  }
  function stepBack() {
    const art = walked; walked = null; if (!art) return;
    art.style.transition = "transform .9s cubic-bezier(.2,.7,.3,1), filter .9s";
    requestAnimationFrame(() => { art.style.transform = ""; art.style.filter = ""; });
    setTimeout(() => { art.style.transition = ""; art.style.transformOrigin = ""; }, 950);
  }
  // THE DOOR IN for the preview (on the live page THE POST's own door, openPop, does the same: opens it unseen, then
  // calls NRP_walkUp)
  window.NRP_walkUp = walkUp; walkUp.spots = SPOTS;
  let walking = false;
  document.addEventListener("click", e => {
    if (window.NRP_HOST) return;                                   // (the live page opens them itself)
    const b = e.target.closest('[data-pop="juke"], [data-pop="books"]'); if (!b) return;
    const d = $("pop-" + b.dataset.pop); if (d.open || walking) return;
    walking = true; d.classList.add("arriving"); d.showModal(); d.dispatchEvent(new Event("opened"));
    walkUp(b.dataset.pop, d).then(() => { walking = false; });
  });
  // THE DOOR OUT: every way out (the x, Escape, a click outside) fades the popup while the room glides back
  ["pop-juke", "pop-books"].forEach(id => {
    const d = $(id), shut = d.close.bind(d);
    d.close = function () {
      if (!d.open || d.classList.contains("leaving")) return;
      if (reduce) { shut(); return; }
      d.classList.add("leaving"); stepBack();
      setTimeout(() => { d.classList.remove("leaving", "arriving"); shut(); }, 450);
    };
    d.querySelector(".close").addEventListener("click", () => d.close());
    d.addEventListener("close", stepBack);
  });

  /* LOOKING UP (Nov 28): both walls are two storeys high now, up past the garlands and the hanging lights to the glass
     roof with the snow on it, as in the room. You arrive at eye level, at the jukebox or the Bookstand; scroll up (a
     mouse wheel or a trackpad), draw a finger down the wall, or press the Up arrow (Page Up, Home) and you look up the
     wall to the roof; scroll back down (Down arrow, Page Down, End) to come back. "Scroll up" at the top of the screen
     says so, until you do (as the room's own "Scroll down" does at the bottom).
     lookUp() keeps how far up you're looking (pan, in screen pixels: 0 = eye level, up to max = the roof) and asks the
     popup's layout to redraw; the layout works out max, since it knows how much wall is above the screen. */
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function lookUp(d, world, cue, layout, busy) {
    const L = { pan: 0, max: 0, dragging: false }; let raf = 0, moved = false;
    L.go = (v, smooth) => {
      v = clamp(v, 0, L.max); cancelAnimationFrame(raf);
      if (v > 6) cue.classList.add("gone");
      if (!smooth || reduce) { L.pan = v; layout(); return; }
      const step = () => { L.pan += (v - L.pan) * .18; if (Math.abs(v - L.pan) < .5) L.pan = v; layout(); if (L.pan !== v) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    L.reset = () => { cancelAnimationFrame(raf); L.pan = 0; cue.classList.remove("gone"); };
    L.cue = () => cue.classList.toggle("none", L.max < 40);          // (no cue if there's hardly anything above)
    // the wheel (a trackpad's two fingers, too): scrolling up looks up
    d.addEventListener("wheel", e => {
      if (busy() || e.ctrlKey) return; e.preventDefault();
      L.go(L.pan - e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1));
    }, { passive: false });
    // the keys (listened for on the whole page: after the picker closes, the focus can be on the page, not the popup)
    document.addEventListener("keydown", e => {
      if (!d.open || busy() || e.altKey || e.metaKey || e.ctrlKey) return;
      const step = { ArrowUp: 140, ArrowDown: -140, PageUp: innerHeight * .8, PageDown: -innerHeight * .8, Home: 1e6, End: -1e6 }[e.key];
      if (step === undefined) return; e.preventDefault(); L.go(L.pan + step, true);
    });
    // a finger (or the mouse) drawn down the wall looks up, as if you'd pulled the wall down; across is left alone
    // (on the Bookstand, across turns the bookcase)
    let p = null;
    world.addEventListener("pointerdown", e => { if (e.button) return; p = { x: e.clientX, y: e.clientY, pan: L.pan, id: e.pointerId }; });
    world.addEventListener("pointermove", e => {
      if (!p || e.pointerId !== p.id) return;
      if (e.pointerType === "mouse" && !e.buttons) { end(); return; }        // (let go outside the window)
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (!L.dragging) {
        if (world.querySelector(".dragging") || Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) return;
        L.dragging = moved = true; world.setPointerCapture(e.pointerId); cancelAnimationFrame(raf);
      }
      L.go(p.pan + dy);
    });
    function end() { p = null; if (L.dragging) { L.dragging = false; setTimeout(() => { moved = false; }, 0); } }
    world.addEventListener("pointerup", end); world.addEventListener("pointercancel", end);
    world.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);   // a look isn't a tap
    return L;
  }

  /* ================= THE JUKEBOX ================= */
  const jset = $("jb-set"), jroom = $("jb-room"), jworld = $("jb-world"), jpic = $("jb-pic"), jstage = $("jb-stage"), jlights = $("jb-lights");
  // the jukebox's box on the wall, and the invisible box over its cabinet that the walk-up lands on
  const [SX, SY, SW, SH] = JB2.stage, [BX, BY, BW, BH] = JB2.body;
  Object.assign(jstage.style, { left: SX / JB2.W * 100 + "%", top: SY / JB2.H * 100 + "%", width: SW / JB2.W * 100 + "%", height: SH / JB2.H * 100 + "%" });
  Object.assign($("jb-target").style, { left: BX / SW * 100 + "%", top: BY / SH * 100 + "%", width: BW / SW * 100 + "%", height: BH / SH * 100 + "%" });
  // the wall's own lights: its bulbs twinkle, the candles flicker, the café's pendants breathe
  const dot = (cls, [x, y], t) => { const i = document.createElement("i"); if (cls) i.className = cls;
    i.style.left = x + "%"; i.style.top = y + "%"; i.style.setProperty("--t", t); i.style.setProperty("--d", (-Math.random() * 6).toFixed(2) + "s"); jlights.appendChild(i); };
  JB2.wallBulbs.forEach((p, i) => { if (i % 2 === 0) dot("", p, (2.4 + Math.random() * 2.8).toFixed(2) + "s"); });
  JB2.flames.forEach(p => dot("flame", p, (2.2 + Math.random() * 1.4).toFixed(2) + "s"));
  JB2.pendants.forEach(p => dot("pendant", p, "6s"));
  /* WHERE IT ALL GOES, on any screen. The jukebox always lands in the same spot, at eye level, with the wall going up
     above it (scroll up to see the rest, to the roof):
     - wide screens (laptops, tablets and phones on their side): the wall as wide as the screen (closer, if the jukebox
       would be less than about half the screen's height), the jukebox in the middle, the floor at the bottom;
     - held upright (phones, tablets): the jukebox about half the screen's height, its garland a sixth of the way
       down (the wall's garland and bows above it), with floor below it for the playlist's card; this uses the phone
       copy (the jukebox's part of the wall).
     The card stands beside the jukebox, over the café, when there's room for it; otherwise it rises from the floor.
     Looking up (JL.pan) moves the whole wall down, the card with it. */
  const GTOP = JB2.garlandTop, FEET = SY + BY + BH, JCX = SX + BX + BW / 2;
  let wallCopy = "";
  function layoutJuke() {
    const vw = jroom.clientWidth, vh = jroom.clientHeight; if (!vw || !vh) return;
    const upright = vw / vh < .9, PH = JB2.phone;
    let s, left, rest, lowest;
    if (upright) {
      s = Math.max(Math.min(.54 * vh / (FEET - GTOP), .86 * vw / BW), vw / PH.w);
      left = clamp(vw / 2 - JCX * s, vw - (PH.x + PH.w) * s, -PH.x * s);
      lowest = vh - JB2.H * s; rest = clamp(.17 * vh - GTOP * s, lowest, 0);
    } else {
      s = Math.max(vw / JB2.W, vh / JB2.renderH, .48 * vh / BH);
      left = clamp(vw / 2 - JCX * s, vw - JB2.W * s, 0);
      lowest = vh - JB2.renderH * s; rest = clamp(vh / 2 - (GTOP + FEET) / 2 * s, lowest, 0);
    }
    JL.max = -rest; JL.cue();
    const top = rest + clamp(JL.pan, 0, JL.max);
    jroom.style.setProperty("--pan", top - rest + "px");
    Object.assign(jworld.style, { width: JB2.W * s + "px", height: JB2.H * s + "px", left: left + "px", top: top + "px" });
    const copy = upright ? "phone" : "wide";
    if (copy !== wallCopy) {
      wallCopy = copy;
      Object.assign(jpic.style, upright
        ? { left: PH.x / JB2.W * 100 + "%", top: "0", width: PH.w / JB2.W * 100 + "%", height: "100%" }
        : { left: "0", top: "0", width: "100%", height: JB2.renderH / JB2.H * 100 + "%" });
      avifCheck.then(() => jpic.style.setProperty("--jb-wall", `url(${pic(JB_WALL[copy])})`));
    }
    const room4card = vw - (left + (SX + BX + BW) * s) - 40;
    const side = !upright && room4card >= 230;
    card.classList.toggle("side", side); card.style.width = side ? Math.min(400, room4card) + "px" : "";
  }
  new ResizeObserver(() => { if ($("pop-juke").open) layoutJuke(); }).observe(jroom);
  const JL = lookUp($("pop-juke"), jworld, $("jb-cue"), layoutJuke, () => !$("jb-picker").hidden);
  // 1. its fairy lights twinkle (every other bulb, each on its own timer)
  JB.bulbs.forEach(([x, y], i) => {
    if (i % 2) return;
    const b = document.createElement("i"); b.style.left = x + "%"; b.style.top = y + "%";
    b.style.setProperty("--t", (2.4 + Math.random() * 2.8).toFixed(2) + "s"); b.style.setProperty("--d", (-Math.random() * 5).toFixed(2) + "s");
    jset.appendChild(b);
  });
  // 2. bubbles rising in the two glowing tubes: each its own size, speed and sway (slow: 4 to 8 seconds to the top)
  JB.tubes.forEach(([x, y, w, h]) => {
    const t = document.createElement("div"); t.className = "jb-tube";
    Object.assign(t.style, { left: x + "%", top: y + "%", width: w + "%", height: h + "%" });
    for (let k = 0; k < 11; k++) {
      const b = document.createElement("b");
      b.style.left = (14 + Math.random() * 64) + "%";
      b.style.setProperty("--s", (9 + Math.random() * 9).toFixed(1) + "%");
      b.style.setProperty("--t", (4 + Math.random() * 4).toFixed(2) + "s");
      b.style.setProperty("--d", (-Math.random() * 8).toFixed(2) + "s");
      b.style.setProperty("--w", ((Math.random() - .5) * 10).toFixed(1) + "px");
      t.appendChild(b);
    }
    jset.appendChild(t);
  });
  // 3. the record on the turntable spins
  if (JB.record) {
    const r = document.createElement("div"); r.className = "jb-record";
    Object.assign(r.style, { left: JB.record[0] + "%", top: JB.record[1] + "%", width: JB.record[2] + "%", height: JB.record[3] + "%" });
    r.appendChild(document.createElement("b")); jset.appendChild(r);
  }
  /* ---------- THE RITUAL: drop a coin, pick a playlist, it plays, the card rises ---------- */
  // where things are on the jukebox, in pixels of its picture (1108 x 1420): left, top, width, height
  const PART = JB2.parts, HINT = JB2.hints;              // (measured on the wall picture: jb2/make_wall.py)
  const place = (el, [x, y, w, h]) => Object.assign(el.style, { left: x / JB.W * 100 + "%", top: y / JB.H * 100 + "%", width: w / JB.W * 100 + "%", height: h / JB.H * 100 + "%" });
  const coinBtn = $("jb-coin"), stripsBtn = $("jb-strips"), hint = $("jb-hint"), disc = $("jb-coin-disc"), card = $("jb-card"), picker = $("jb-picker");
  place(coinBtn, PART.coin); place(stripsBtn, PART.strips);
  disc.style.left = HINT.disc[0] / JB.W * 100 + "%"; disc.style.top = HINT.disc[1] / JB.H * 100 + "%";
  const lamp = (cls, part) => { const l = document.createElement("i"); l.className = "jb-lamp " + cls; place(l, part); jset.appendChild(l); return l; };
  lamp("plate coined", PART.plate); lamp("red coined", PART.btnL); lamp("red coined", PART.btnR);
  const bar = lamp("bar", PART.bar); lamp("jewel", PART.jewel);
  const pointAt = (x, y, text) => { hint.style.left = x / JB.W * 100 + "%"; hint.style.top = y / JB.H * 100 + "%"; hint.textContent = text; };

  // the sounds come from the site-wide sound feature (assets/sound.js): one switch for the whole tiny world
  const Sound = { play: n => window.NRSound && NRSound.play(n), stop: () => window.NRSound && NRSound.stop() };

  // the playlists on the title strips: A1 is John's; each of its songs (when they come) gets its own strip, and the
  // next jukebox playlists get the blank strips
  const TITLES = [{ no: "A1", title: JUKEBOX.title, sub: JUKEBOX.artist }]
    .concat(JUKEBOX.songs.map((s, i) => ({ no: "B" + (i + 1), title: s, sub: "from " + JUKEBOX.title })));
  const list = $("jb-titles");
  TITLES.concat(TITLES.length < 3 ? [{ no: "B1" }, { no: "C1" }].slice(0, 3 - TITLES.length) : []).forEach((t, i) => {
    const li = document.createElement("li"), b = document.createElement("button"); b.type = "button";
    const no = document.createElement("span"); no.className = "no"; no.textContent = t.no;
    const words = document.createElement("span"); words.textContent = t.title || "More playlists soon";
    if (t.sub) { const sm = document.createElement("small"); sm.textContent = t.sub; words.appendChild(sm); }
    b.append(no, words); if (!t.title) b.disabled = true; else b.addEventListener("click", () => play(i));
    li.appendChild(b); list.appendChild(li);
  });

  const live = JUKEBOX.staging || Date.now() >= JUKEBOX.opens;
  let state = "idle", timers = [];
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  function reset() {
    timers.forEach(clearTimeout); timers = []; Sound.stop(); state = "idle";
    jset.classList.remove("lit", "playing"); card.classList.remove("shown"); picker.hidden = true;
    stripsBtn.disabled = true; stripsBtn.classList.remove("next");
    coinBtn.disabled = !live; coinBtn.classList.toggle("next", live);
    pointAt(...HINT.coin, live ? "Drop a coin" : "Plays Dec 1 · 11:11 AM MT");
  }
  coinBtn.addEventListener("click", () => {                       // 1. the coin
    if (state !== "idle") return; state = "coined"; coinBtn.classList.remove("next"); hint.textContent = "";
    Sound.play("coin");
    if (!reduce) { disc.classList.remove("drop"); void disc.offsetWidth; disc.classList.add("drop"); }
    later(reduce ? 0 : 700, () => {
      jset.classList.add("lit");
      stripsBtn.disabled = false; stripsBtn.classList.add("next"); pointAt(...HINT.strips, "Pick a playlist");
    });
  });
  stripsBtn.addEventListener("click", () => {                     // 2. the title strips, up close: pick a playlist
    if (state !== "coined") return; picker.hidden = false; const first = list.querySelector("button:not(:disabled)"); if (first) first.focus();
  });
  picker.addEventListener("click", e => { if (e.target === picker) picker.hidden = true; });
  function play(i) {                                              // 3. the record plays, then the card rises
    const t = TITLES[i]; picker.hidden = true; state = "playing";
    stripsBtn.classList.remove("next"); stripsBtn.disabled = true; hint.textContent = "";
    bar.classList.remove("flash"); void bar.offsetWidth; bar.classList.add("flash");
    Sound.play("whir");
    later(reduce ? 0 : 1000, () => { jset.classList.add("playing"); Sound.play("crackle"); });
    later(reduce ? 0 : 2300, () => {
      $("j-kicker").textContent = `Now playing · ${t.no} · ${JUKEBOX.kicker}`;
      $("j-title").textContent = JUKEBOX.title; $("j-by").textContent = JUKEBOX.artist; $("j-line").textContent = JUKEBOX.line;
      card.classList.add("shown");
    });
  }
  $("pop-juke").addEventListener("cancel", e => { if (!picker.hidden) { e.preventDefault(); picker.hidden = true; } });
  $("pop-juke").addEventListener("opened", () => { JL.reset(); layoutJuke(); reset(); });
  $("pop-juke").addEventListener("close", () => { timers.forEach(clearTimeout); Sound.stop(); });

  // the card's songs (when they come) and its way out
  if (JUKEBOX.songs.length) {
    const ol = $("j-songs"); ol.hidden = false;
    JUKEBOX.songs.forEach(s => { const li = document.createElement("li"); li.textContent = s; ol.appendChild(li); });
  }
  const playBtn = $("j-play");
  if (live) { playBtn.href = JUKEBOX.url; playBtn.textContent = "Press play →"; }
  $("j-note").textContent = JUKEBOX.staging ? "Staging: on the live site the coin slot opens Dec 1 at 11:11 AM MT" : "";

  /* ================= THE BOOKSTAND ================= */
  const stage = $("bs-stage"), tower = $("bs-tower");
  const top = $("bs-topper");
  avifCheck.then(() => { top.src = pic(BS_IMG.topper); });
  Object.assign(top.style, { left: BS.topper[0] + "%", top: BS.topper[1] + "%", width: BS.topper[2] + "%", height: BS.topper[3] + "%" });
  // the set's own fairy lights twinkle (every other bulb, each on its own timer)
  const twinkle = (parent, pts, every) => pts.forEach(([x, y], i) => {
    if (i % every) return;
    const b = document.createElement("i"); b.style.left = x + "%"; b.style.top = y + "%";
    b.style.setProperty("--t", (2.4 + Math.random() * 2.6).toFixed(2) + "s"); b.style.setProperty("--d", (-Math.random() * 5).toFixed(2) + "s");
    parent.appendChild(b);
  });
  // the wall's own lights (the café's garland and pendants, the candles), as on the jukebox's wall
  const blights = $("bs-lights");
  const bdot = (cls, [x, y], t) => { const i = document.createElement("i"); if (cls) i.className = cls;
    i.style.left = x + "%"; i.style.top = y + "%"; i.style.setProperty("--t", t); i.style.setProperty("--d", (-Math.random() * 6).toFixed(2) + "s"); blights.appendChild(i); };
  BS2.wallBulbs.forEach((p, i) => { if (i % 2 === 0) bdot("", p, (2.4 + Math.random() * 2.8).toFixed(2) + "s"); });
  BS2.flames.forEach(p => bdot("flame", p, (2.2 + Math.random() * 1.4).toFixed(2) + "s"));
  BS2.pendants.forEach(p => bdot("pendant", p, "6s"));
  /* WHERE IT ALL GOES, on any screen (as the jukebox's: the bookcase always lands in the same spot, at eye level,
     the wall going up above it to the roof):
     - wide screens: the wall as wide as the screen, so you see the café's arch, the Bookstand, the poster, LIFE and
       the hanging lights coming down from above; closer if the bookcase would be less than about 44% of the
       screen's height (on a short screen, a phone on its side, 60%: so the books are big enough to tap);
     - held upright: the bookcase about half the screen's height, its crown a little over a fifth of the way down
       (the ends of the hanging lights just showing above it), floor under it.
     The arrows stand either side of the bookcase, halfway up; the hint lies on the floor under it. Looking up (BL.pan)
     moves the wall down, and the arrows and the hint with it. */
  const broom = $("bs-room"), bworld = $("bs-world"), bpic = $("bs-pic"), glow = $("bs-glow");
  const [KX, KY, KW, KH] = BS2.set, [TX, TY, TW, TH] = BS2.body;
  Object.assign(stage.style, { left: KX / BS2.W * 100 + "%", top: KY / BS2.H * 100 + "%", width: KW / BS2.W * 100 + "%", height: KH / BS2.H * 100 + "%" });
  Object.assign($("bs-target").style, { left: (TX - KX) / KW * 100 + "%", top: (TY - KY) / KH * 100 + "%", width: TW / KW * 100 + "%", height: TH / KH * 100 + "%" });
  Object.assign(glow.style, { left: (TX - .7 * TW) / BS2.W * 100 + "%", top: (TY - .1 * TH) / BS2.H * 100 + "%", width: 2.4 * TW / BS2.W * 100 + "%", height: 1.2 * TH / BS2.H * 100 + "%" });
  let bookCopy = "";
  function layoutBooks() {
    const vw = broom.clientWidth, vh = broom.clientHeight; if (!vw || !vh) return;
    const upright = vw / vh < .9, PH = BS2.phone, BCX = TX + TW / 2;
    const clampB = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    let s, left, rest;
    if (upright) {
      s = Math.max(.53 * vh / TH, vw / PH.w);
      left = clampB(vw / 2 - BCX * s, vw - (PH.x + PH.w) * s, -PH.x * s);
      rest = clampB(.22 * vh - TY * s, vh - BS2.H * s, 0);            // (the hanging lights' ends just showing above)
    } else {
      s = Math.max(vw / BS2.W, vh / BS2.renderH, (vh < 560 ? .6 : .44) * vh / TH);
      left = clampB(vw / 2 - BCX * s, vw - BS2.W * s, 0);
      rest = clampB(vh / 2 - (TY + TH / 2) * s, vh - BS2.renderH * s, 0);
    }
    BL.max = -rest; BL.cue();
    const top = rest + clampB(BL.pan, 0, BL.max);
    Object.assign(bworld.style, { width: BS2.W * s + "px", height: BS2.H * s + "px", left: left + "px", top: top + "px" });
    stage.style.setProperty("--sw", KW * s + "px");
    const copy = upright ? "phone" : "wide";
    if (copy !== bookCopy) {
      bookCopy = copy;
      Object.assign(bpic.style, upright
        ? { left: PH.x / BS2.W * 100 + "%", top: "0", width: PH.w / BS2.W * 100 + "%", height: "100%" }
        : { left: "0", top: "0", width: "100%", height: BS2.renderH / BS2.H * 100 + "%" });
      avifCheck.then(() => bpic.style.setProperty("--bs-wall", `url(${pic(BS_WALL[copy])})`));
    }
    // the arrows either side of the bookcase (a little wider than it, so it can turn), the hint under it
    const cx = left + BCX * s, half = TW * s * .62 + 14, midY = top + (TY + TH * .5) * s, footY = top + (TY + TH) * s;
    Object.assign($("bt-left").style, { left: clampB(cx - half - 44, 6, vw - 100) + "px", top: midY - 22 + "px" });
    Object.assign($("bt-right").style, { left: clampB(cx + half, 56, vw - 50) + "px", top: midY - 22 + "px" });
    // under it: the hint, then the way to the shelf up close (looking up, they go down with the floor)
    const seeY = Math.min(footY + 46, vh - 46 + (top - rest));
    Object.assign($("bt-see").style, { left: cx + "px", top: seeY + "px" });
    const hint = document.querySelector(".bt-hint");
    Object.assign(hint.style, { left: cx + "px", top: Math.min(footY + 12, seeY - 28) + "px" });
  }
  new ResizeObserver(() => { if ($("pop-books").open) { layoutBooks(); build(); } }).observe(broom);
  const BL = lookUp($("pop-books"), bworld, $("bs-cue"), layoutBooks, () => !$("bt-card").hidden || !$("bt-shelf").hidden);

  const REST = -45;                         // at rest the bookcase stands corner-on, exactly as the set designer drew it
  let a = REST, target = REST, built = 0, shade = [];
  const el = (cls, w, h, tf, face, dark) => {
    const d = document.createElement("div"); d.className = cls;
    Object.assign(d.style, { width: w + "px", height: h + "px", left: -w / 2 + "px", top: -h / 2 + "px", transform: tf });
    tower.appendChild(d); if (face !== undefined) shade.push([d, face, dark]); return d;
  };
  function build() {
    const sw = stage.clientWidth; if (!sw || Math.abs(sw - built) < 2) return; built = sw;
    tower.textContent = ""; shade = [];
    // the box: measured on the designer's render (its far corners at 390 and 716 px of 1108; 1054 px tall)
    const Wf = sw * .2081, Hb = sw * .9513, half = Wf / 2;
    // the four sides
    FACES.forEach((F, k) => {
      const f = el("bs-face" + (F.mirror ? " mirror" : ""), Wf, Hb, `rotateY(${k * 90}deg) translateZ(${half}px)`, k * 90, .55);
      const tex = document.createElement("div"); tex.className = "tex"; tex.style.backgroundImage = `url(${pic(BS_IMG[F.side])})`; f.appendChild(tex);
      twinkle(f, BS.sideBulbs[F.side].map(([x, y]) => [F.mirror ? 100 - x : x, y]), 3);
      (F.books || []).forEach((n, s) => {
        if (n === null || n === undefined || !BOOKSTAND[n]) return;
        const b = BOOKSTAND[n], [sx, sy, sw_, sh] = BS.slots[F.side][s];
        const x = F.mirror ? 100 - sx - sw_ : sx;
        // the real cover, as tall as the slot (90% for the tall bottom slot), at its own shape, standing on the shelf
        const tall = sh / sw_ * (Wf / Hb) < .9 ? 1 : .9, hgt = sh * tall, r = b.shape || .773;
        const wid = hgt * Hb / Wf * r;
        const btn = document.createElement("button"); btn.type = "button"; btn.className = "bs-book"; btn.dataset.book = n;
        btn.setAttribute("aria-label", `${b.title}, by ${b.author}`);
        Object.assign(btn.style, { left: (x + sw_ / 2 - wid / 2) + "%", top: (sy + sh - hgt) + "%", width: wid + "%", height: hgt + "%" });
        const img = document.createElement("img"); img.src = pic(b.cover); img.alt = ""; img.draggable = false; img.decoding = "async"; btn.appendChild(img);
        f.appendChild(btn);
      });
    });
    // the top cap (a slab a touch wider than the box) and the plinth (wider again, on the turntable plate)
    const slab = (y, w, t) => {
      for (let k = 0; k < 4; k++) el("bs-wood", w, t, `translateY(${y}px) rotateY(${k * 90}deg) translateZ(${w / 2}px)`, k * 90, .5);
      el("bs-wood dark", w, w, `translateY(${y - t / 2}px) rotateX(90deg)`);
    };
    slab(-Hb / 2 - sw * .006, Wf * 1.05, sw * .012);
    slab(Hb / 2 + sw * .012, Wf * 1.16, sw * .022);
    render();
  }
  function render() {
    tower.style.transform = `rotateY(${a}deg)`;
    for (const [d, face, dark] of shade) {          // each side lit by how squarely it faces you
      const f = Math.cos((face + a) * Math.PI / 180);
      d.style.filter = `brightness(${(1 - dark + dark * Math.max(0, f) + .12 * Math.max(0, f)).toFixed(3)})`;
    }
  }
  let raf = 0;
  function settle() {
    cancelAnimationFrame(raf);
    const step = () => { a += (target - a) * .12; if (Math.abs(target - a) < .05) a = target; render(); if (a !== target) raf = requestAnimationFrame(step); };
    if (reduce) { a = target; render(); } else raf = requestAnimationFrame(step);
  }
  const snap = v => Math.round((v - REST) / 90) * 90 + REST;          // always come to rest corner-on, like the set
  const turn = dir => { target = snap(target) + dir * 90; settle(); };
  $("bt-left").addEventListener("click", () => turn(-1));
  $("bt-right").addEventListener("click", () => turn(1));
  $("pop-books").addEventListener("keydown", e => {
    if (!$("bt-card").hidden || !$("bt-shelf").hidden) return;
    if (e.key === "ArrowLeft") { turn(-1); e.preventDefault(); }
    if (e.key === "ArrowRight") { turn(1); e.preventDefault(); }
  });
  // dragging: the bookcase follows your finger; let go and it carries on a little, then settles corner-on
  let down = null;
  stage.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, a, moved: false, t: performance.now(), v: 0 }; cancelAnimationFrame(raf); });
  stage.addEventListener("pointermove", e => {
    if (!down || BL.dragging) return; const dx = e.clientX - down.x;
    if (e.pointerType === "mouse" && !e.buttons) { up(); down = null; return; }
    // across turns it (up and down is looking up the wall: lookUp)
    if (!down.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - down.y)) { down.moved = true; stage.setPointerCapture(e.pointerId); stage.classList.add("dragging"); }
    if (!down.moved) return;
    const now = performance.now(), na = down.a + dx * .5; down.v = (na - a) / Math.max(1, now - down.t) * 16; down.t = now;
    a = na; target = a; render();
  });
  const up = () => {
    if (!down) return; stage.classList.remove("dragging");
    if (down.moved) { target = snap(a + down.v * 8); settle(); }
    setTimeout(() => { down = null; }, 0);
  };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  // picking a book: it comes off the shelf, up close, with its way out
  function showBook(n) {
    const b = BOOKSTAND[n];
    $("bt-card-img").src = pic(b.cover); $("bt-card-img").alt = `The cover of ${b.title}`;
    $("bt-card-title").textContent = b.title; $("bt-card-author").textContent = b.author;
    const go = $("bt-go"); go.href = b.url; go.textContent = b.cta + " →";
    $("bt-card").hidden = false; $("bt-back").focus();
  }
  tower.addEventListener("click", e => {
    const btn = e.target.closest(".bs-book"); if (!btn || (down && down.moved)) return;
    showBook(+btn.dataset.book);
  });
  $("bt-back").addEventListener("click", () => { $("bt-card").hidden = true; });
  $("pop-books").addEventListener("cancel", e => { if (!$("bt-card").hidden) { e.preventDefault(); $("bt-card").hidden = true; } });
  /* THE SHELF UP CLOSE (Nov 28): every book on the Bookstand at once, face-out on an oak shelf, big enough to read,
     with its title and author under it (the turning bookcase stays as it is; this is the step closer). Tap one and it
     comes off the shelf, up close, as on the bookcase; "Put it back" returns you to the shelf. */
  const shelf = $("bt-shelf"), shelfList = $("bt-shelf-books");
  BOOKSTAND.forEach((b, n) => {
    const li = document.createElement("li"), btn = document.createElement("button");
    btn.type = "button"; btn.className = "bt-shelf-book"; btn.setAttribute("aria-label", `${b.title}, by ${b.author}`);
    const img = document.createElement("img"); img.alt = ""; img.style.aspectRatio = String(b.shape || .773);
    avifCheck.then(() => { img.src = pic(b.cover); });
    const t = document.createElement("b"); t.textContent = b.title;
    const by = document.createElement("small"); by.textContent = b.author;
    btn.append(img, t, by); btn.addEventListener("click", () => showBook(n));
    li.appendChild(btn); shelfList.appendChild(li);
  });
  $("bt-see").addEventListener("click", () => { shelf.hidden = false; shelfList.querySelector("button").focus(); });
  $("bt-shelf-back").addEventListener("click", () => { shelf.hidden = true; $("bt-see").focus(); });
  $("pop-books").addEventListener("cancel", e => { if (e.defaultPrevented || shelf.hidden) return; e.preventDefault(); shelf.hidden = true; });
  // on opening: laid out and built (unseen, while the room walks up to it); once you've arrived, it swings round into
  // place, so it's plain it turns
  $("pop-books").addEventListener("opened", () => {
    $("bt-card").hidden = true; shelf.hidden = true; BL.reset(); layoutBooks(); build();
    if (!reduce) { a = REST - 70; target = REST; render(); } else { a = target = REST; render(); }
  });
  $("pop-books").addEventListener("arrived", () => { if (!reduce) setTimeout(settle, 120); });
  new ResizeObserver(() => { if ($("pop-books").open) build(); }).observe(stage);

  // Escape leaves the same way as the x (after the card, picker or book card have had their say: these come last)
  ["pop-juke", "pop-books"].forEach(id => $(id).addEventListener("cancel", e => { if (e.defaultPrevented) return; e.preventDefault(); $(id).close(); }));
})();
