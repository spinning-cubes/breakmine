let myFont = new FontFace(
    "Minecraft",
    "url(src/resources/font/other-formats/Minecraft.woff2)"
  );
  
  myFont.load().then((font) => {
    document.fonts.add(font);
    console.log('font added');
  })
  .catch((error) => {
    console.log(error);
  });
