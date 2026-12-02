import React, { memo } from "react";
import cssStyles from "./Footer.module.css";

const formatIso = updatedAt => updatedAt && new Date(updatedAt).toISOString();
const formatReadable = updatedAt =>
  updatedAt && new Date(updatedAt).toDateString();

export default memo(({ updatedAt }) => (
  <footer className={cssStyles.footer}>
    <p id="note">
      * some series might not be trilogies anymore, despite what who grew in the
      80s thinks
    </p>

    <p className={cssStyles.credits}>
      Made by{" "}
      <a rel="noopener noreferrer" target="_blank" href="https://cedmax.net">
        cedmax
      </a>{" "}
      in order to win an argument.
      <br />
      Ratings from{" "}
      <a rel="noopener noreferrer" href="https://www.imdb.com">
        <img width="50" src={`${process.env.PUBLIC_URL}/imdb.png`} alt="IMDb" />
      </a>{" "}
      and{" "}
      <a rel="noopener noreferrer" href="https://www.themoviedb.org">
        <img width="60" src={`${process.env.PUBLIC_URL}/tmdb.png`} alt="The Movie Database" />
      </a>
      , last fetched
      <time dateTime={formatIso(updatedAt)}> {formatReadable(updatedAt)}</time>.
    </p>
  </footer>
));
