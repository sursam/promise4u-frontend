// Markup adapted from the supplied html/index.html. Dynamic values are escaped by renderTemplate.

export const heroItem = `<div class="item">
                    <div class="main-slider-one__item">
                        <div class="main-slider-one__bg" style="{{imageStyle}}"></div>
                        <div class="main-slider-one__shape">
                            <img src="/careold/assets/images/shapes/slider-1-shape-1.png" alt="">
                        </div>
                        <div class="main-slider-one__shape-two">
                            <img src="/careold/assets/images/shapes/slider-1-shape-2.png" alt="">
                        </div>
                        <div class="container">
                            <div class="row">
                                <div class="col-md-12 text-center">
                                    <div class="main-slider-one__content">
                                        <h5 class="main-slider-one__sub-title">{{tagline}}</h5>
                                        <h2 class="main-slider-one__title">{{heading:lines}}</h2>
                                        <div class="main-slider-one__btn">
                                            <a href="{{href}}" class="careold-btn"><i>{{button}}</i><span>{{button}}</span></a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
`;

export const hero = `<section class="main-slider-one">
            <div class="main-slider-one__carousel careold-owl__carousel owl-carousel" data-owl-options="{
		&quot;loop&quot;: true,
		&quot;animateOut&quot;: &quot;fadeOut&quot;,
		&quot;animateIn&quot;: &quot;fadeIn&quot;,
		&quot;items&quot;: 1,
		&quot;autoplay&quot;: true,
		&quot;autoplayTimeout&quot;: 7000,
		&quot;smartSpeed&quot;: 1000,
		&quot;nav&quot;: true,
        &quot;navText&quot;: [&quot;<span class=\\&quot;icon-arrow-left2\\&quot;></span>&quot;,&quot;<span class=\\&quot;icon-arrow-right2\\&quot;></span>&quot;],
		&quot;dots&quot;: false,
		&quot;margin&quot;: 0
	    }">
                {{items:html}}
            </div>
        </section>
`;

export const featuresItem = `<div class="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="{{delay}}">
                        <div class="feature-one__item text-center">
                            <div class="feature-one__item__icon">
                                <i class="{{icon}}"></i>
                                <span class="feature-one__item__icon__zoom">
                                    <i class="{{icon}}"></i>
                                </span>
                            </div>
                            <h3 class="feature-one__item__title">{{title:lines}}</h3>
                            <p class="feature-one__item__text">{{text}}</p>
                        </div>
                    </div>
`;

export const features = `<section class="feature-one">
            <div class="feature-one__shape" style="background-image: url(/careold/assets/images/shapes/feature-bg-shape-1.png);"></div>
            <div class="container">
                <div class="row gutter-y-30">
                    {{items:html}}
                </div>
            </div>
        </section>
`;

export const about = `<section class="about-one">
            <div class="about-one__shape-one" style="background-image: url(/careold/assets/images/shapes/about-1-shape-1.png);"></div>
            <div class="about-one__shape-two" style="background-image: url(/careold/assets/images/shapes/about-1-shape-2.png);"></div>
            <div class="container">
                <div class="row">
                    <div class="col-lg-6">
                        <div class="about-one__image wow fadeInLeft" data-wow-delay="00ms">
                            <img src="{{image}}" alt="{{imageAlt}}">
                            <div class="about-one__image__experiance wow fadeInUp" data-wow-delay="200ms">
                                <div class="about-one__image__experiance__icon">
                                    <i class="icon-clock1"></i>
                                    <span class="about-one__image__experiance__icon__zoom">
                                        <i class="icon-clock1"></i>
                                    </span>
                                </div>
                                <h4 class="about-one__image__experiance__year">{{badgeTitle}}</h4>
                                <p class="about-one__image__experiance__text">{{badgeText}}</p>
                            </div>
                            <div class="about-one__image__ratings wow fadeInUp" data-wow-delay="300ms"><div class="about-one__image__ratings__icon"><img src="/careold/assets/images/shapes/star.png" alt=""></div>{{badgeNote}}</div>
                        </div>
                    </div>
                    <div class="col-lg-6 wow fadeInRight" data-wow-delay="300ms">
                        <div class="about-one__content">
                            <div class="sec-title text-left">
                                <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                                <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                            </div>
                            <div class="about-one__content__text">{{copy:html}}</div>
                            <div class="about-one__content__box" style="--accent-color: #c4eee4">
                                <div class="about-one__content__box__icon">
                                    <i class="icon-strategies"></i>
                                    <span class="about-one__content__box__icon__zoom">
                                        <i class="icon-strategies"></i>
                                    </span>
                                </div>
                                <h3 class="about-one__content__box__title">{{boxTitle0}}</h3>
                                <p class="about-one__content__box__text">{{boxText0}}</p>
                            </div>
                            <div class="about-one__content__box" style="--accent-color: #f8ce75">
                                <div class="about-one__content__box__icon">
                                    <i class="icon-complete"></i>
                                    <span class="about-one__content__box__icon__zoom">
                                        <i class="icon-complete"></i>
                                    </span>
                                </div>
                                <h3 class="about-one__content__box__title">{{boxTitle1}}</h3>
                                <p class="about-one__content__box__text">{{boxText1}}</p>
                            </div>
                            <ul class="about-one__content__list">
                                <li><span class="icon-check"></span>{{point0}}</li>
                                <li><span class="icon-check"></span>{{point1}}</li>
                            </ul>
                            <a href="{{href}}" class="careold-btn"><i>{{button}}</i><span>{{button}}</span></a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
`;

export const servicesItem = `<div class="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="{{delay}}">
                        <div class="service-one__item">
                            <div class="service-one__item__image">
                                <img src="{{image}}" alt="{{imageAlt}}">
                            </div>
                            <div class="service-one__item__content" style="background-image: url(/careold/assets/images/shapes/service-1-shape.png);">
                                <div class="service-one__item__number">{{eyebrow}}</div>
                                <h3 class="service-one__item__title">
                                    <a href="{{href}}">{{title}}</a>
                                </h3>
                                <p class="service-one__item__text">{{text}}</p>
                                <a href="{{href}}" class="service-one__item__link"><span class="service-one__item__link__icon"><i class="icon-up-right-arrow"></i></span>{{button}}</a>
                            </div>
                        </div>
                    </div>
`;

export const services = `<section class="service-one">
            <div class="service-one__bg" style="background-image: url(/careold/assets/images/shapes/service-bg-1.jpg);"></div>
            <div class="container">
                <div class="sec-title text-center">
                    <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                    <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                </div>
                <div class="row gutter-y-30">
                    {{items:html}}
                </div>
            </div>
        </section>
`;

export const whyItem = `<div class="col-lg-3 col-md-6 wow fadeInUp" data-wow-delay="{{delay}}">
                        <div class="why-choose-one__item" style="{{accentStyle}}">
                            <div class="why-choose-one__item__icon">
                                <i class="{{icon}}"></i>
                                <span class="why-choose-one__item__icon__zoom">
                                    <i class="{{icon}}"></i>
                                </span>
                            </div>
                            <h4 class="why-choose-one__item__title">{{title}}</h4>
                            <p class="why-choose-one__item__text">{{text}}</p>
                        </div>
                    </div>
`;

export const why = `<section class="why-choose-one">
            <div class="container">
                <div class="row gutter-y-30">
                    <div class="col-xl-5 wow fadeInUp" data-wow-delay="00ms">
                        <div class="sec-title text-left">
                            <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                            <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                        </div>
                        <p class="why-choose-one__text">{{text}}</p>
                    </div>
                    <div class="col-xl-7 wow fadeInUp" data-wow-delay="100ms">
                        <div class="why-choose-one__experiance count-box">
                            <div class="why-choose-one__experiance__image" style="{{imageStyle}}"></div>
                            <div class="why-choose-one__experiance__content">
                                <h3 class="why-choose-one__experiance__count"><span class="count-text" data-stop="{{count}}" data-speed="1500">0</span>{{suffix}}</h3>
                                <p class="why-choose-one__experiance__text">{{countLabel}}</p>
                                <img src="/careold/assets/images/shapes/star.png" alt="">
                            </div>
                        </div>
                    </div>
                    {{items:html}}
                </div>
            </div>
        </section>
`;

export const portfolioItem = `<div class="item">
                    <div class="portfolio-one__item">
                        <img src="{{image}}" alt="{{imageAlt}}">
                        <div class="portfolio-one__item__rm">
                            <a href="{{href}}" aria-label="{{title}}"><i class="icon-up-right-arrow"></i></a>
                        </div>
                        <div class="portfolio-one__item__content">
                            <p class="portfolio-one__item__cat">{{category}}</p>
                            <h3 class="portfolio-one__item__title"><a href="{{href}}">{{title}}</a></h3>
                        </div>
                    </div>
                </div>
`;

export const portfolio = `<section class="portfolio-one">
            <div class="portfolio-one__bg" style="background-image: url(/careold/assets/images/shapes/portfolio-bg-1.jpg);"></div>
            <div class="container">
                <div class="sec-title text-center">
                    <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                    <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                </div>
            </div>
            <div class="portfolio-one__carousel careold-owl__carousel careold-owl__carousel--basic-nav owl-carousel" data-owl-options="{
			&quot;items&quot;: 1,
			&quot;margin&quot;: 30,
			&quot;loop&quot;: true,
			&quot;smartSpeed&quot;: 700,
			&quot;nav&quot;: false,
			&quot;navText&quot;: [&quot;<span>Prev</span>&quot;,&quot;<span>Next</span>&quot;],
			&quot;dots&quot;: true,
			&quot;center&quot;: true,
			&quot;autoplay&quot;: true,
			&quot;responsive&quot;: {
				&quot;0&quot;: {
					&quot;items&quot;: 1
				},
				&quot;768&quot;: {
					&quot;stagePadding&quot;: 60,
					&quot;items&quot;: 1
				},
				&quot;992&quot;: {
					&quot;stagePadding&quot;: 160,
					&quot;items&quot;: 1
				},
				&quot;1280&quot;: {
					&quot;stagePadding&quot;: 315,
					&quot;items&quot;: 1
				},
				&quot;1440&quot;: {
					&quot;stagePadding&quot;: 390,
					&quot;items&quot;: 1
				},
				&quot;1600&quot;: {
					&quot;stagePadding&quot;: 590,
					&quot;items&quot;: 1
				}
			}
		}">
                {{items:html}}
            </div>
        </section>
`;

export const processItem = `<div class="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="{{delay}}">
                        <div class="work-process-one__item text-center">
                            <div class="work-process-one__item__icon">
                                <div class="work-process-one__item__icon__dot"></div>
                                <div class="work-process-one__item__icon__dot"></div>
                                <div class="work-process-one__item__icon__inner"><i class="{{icon}}"></i></div>
                            </div>
                            <h4 class="work-process-one__item__title">{{title:lines}}</h4>
                            <p class="work-process-one__item__text">{{text}}</p>
                            <div class="work-process-one__item__number"></div>
                        </div>
                    </div>
`;

export const process = `<section class="work-process-one">
            <div class="container">
                <div class="sec-title text-center">
                    <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                    <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                </div>
                <div class="row gutter-y-30">
                    {{items:html}}
                </div>
            </div>
            <div class="work-process-one__border wow fadeInUp" data-wow-delay="300ms" style="background-image: url(/careold/assets/images/shapes/work-process-one-border.png);"></div>
        </section>
`;

export const reviewsItem = `<div class="item">
                        <div class="testimonials-card wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="{{delay}}">
                            <div class="testimonials-card__bg" style="background-image: url(/careold/assets/images/shapes/testi-card-bg-1-1.jpg);"></div>
                            <div class="testimonials-card__top">
                                <div class="testimonials-card__header">
                                    <div>
                                        <h3 class="testimonials-card__name">{{title}}</h3>
                                        <p class="testimonials-card__designation">{{role}}</p>
                                    </div>
                                    <div class="testimonials-card__image">
                                        <img src="{{image}}" alt="{{imageAlt}}">
                                    </div>
                                </div>
                                <div class="testimonials-card__content">{{text}}</div>
                            </div>
                            <div class="testimonials-card__bottom">
                                <div class="testimonials-card__quote"><i class="icon-quote"></i></div>
                                <div class="testimonials-card__rating">{{stars:html}}</div>
                            </div>
                        </div>
                    </div>
`;

export const reviews = `<section class="testimonials-one">
            <div class="container">
                <div class="sec-title text-left">
                    <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                    <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                </div>
            </div>
            <div class="testimonials-one__container container">
                <div class="testimonials-one__carousel careold-owl__carousel careold-owl__carousel--with-shadow careold-owl__carousel--basic-nav owl-carousel" data-owl-options="{
				&quot;items&quot;: 1,
				&quot;margin&quot;: 30,
				&quot;loop&quot;: false,
				&quot;smartSpeed&quot;: 700,
				&quot;nav&quot;: true,
				&quot;navText&quot;: [&quot;<span>Prev</span>&quot;,&quot;<span>Next</span>&quot;],
				&quot;dots&quot;: true,
				&quot;autoplay&quot;: false,
				&quot;responsive&quot;: {
					&quot;0&quot;: {
						&quot;items&quot;: 1
					},
					&quot;768&quot;: {
						&quot;items&quot;: 2
					},
					&quot;992&quot;: {
						&quot;items&quot;: 3
					},
					&quot;1300&quot;: {
						&quot;items&quot;: 4
					}
				}
			}">
                    {{items:html}}
                </div>
            </div>
        </section>
`;

export const teamItem = `<div class="item">
                        <div class="team-card wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="{{delay}}">
                            <div class="team-card__content">
                                <h3 class="team-card__title">
                                    <a href="{{href}}">{{title}}</a>
                                </h3>
                                <p class="team-card__designation">{{role}}</p>
                                <div class="team-card__hover">
                                    <span class="team-card__hover__btn"><i class="icon-plus"></i></span>
                                    <div class="team-card__hover__social"><a href="{{href}}" aria-label="{{title}}"><i class="icon-up-right-arrow" aria-hidden="true"></i></a></div>
                                </div>
                            </div>
                            <div class="team-card__image">
                                <img src="{{image}}" alt="{{imageAlt}}">
                            </div>
                        </div>
                    </div>
`;

export const team = `<section class="team-one">
            <div class="team-one__bg" style="background-image: url(/careold/assets/images/shapes/team-bg-1.jpg);"></div>
            <div class="container">
                <div class="sec-title text-center">
                    <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                    <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                </div>
                <div class="team-one__carousel careold-owl__carousel careold-owl__carousel--basic-nav owl-carousel" data-owl-options="{
				&quot;items&quot;: 1,
				&quot;margin&quot;: 30,
				&quot;loop&quot;: false,
				&quot;smartSpeed&quot;: 700,
				&quot;nav&quot;: false,
				&quot;navText&quot;: [&quot;<span class=\\&quot;fa fa-angle-left\\&quot;></span>&quot;,&quot;<span class=\\&quot;fa fa-angle-right\\&quot;></span>&quot;],
				&quot;dots&quot;: true,
				&quot;autoplay&quot;: false,
				&quot;responsive&quot;: {
					&quot;0&quot;: {
						&quot;items&quot;: 1
					},
					&quot;768&quot;: {
						&quot;items&quot;: 2
					},
					&quot;992&quot;: {
						&quot;items&quot;: 3
					}
				}
			}">
                    {{items:html}}
                </div>
            </div>
        </section>
`;

export const articlesItem = `<div class="item">
                        <div class="blog-card wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="{{delay}}">
                            <div class="blog-card__image">
                                <div class="blog-card__image__inner">
                                    <img src="{{image}}" alt="{{imageAlt}}">
                                    <img src="{{image}}" alt="{{imageAlt}}">
                                    <a href="{{href}}" class="blog-card__image__link"><span class="sr-only">{{title}}</span></a>
                                </div>
                                <div class="blog-card__cate"><a href="{{archive}}">{{category}}</a></div>
                                <div class="blog-card__date">{{date:html}}</div>
                            </div>
                            <div class="blog-card__content">
                                <ul class="list-unstyled blog-card__meta"><li><i class="fas fa-user" aria-hidden="true"></i> {{byline}}</li></ul>
                                <h3 class="blog-card__title"><a href="{{href}}">{{title}}</a></h3>
                                <a href="{{href}}" class="blog-card__link"><span class="blog-card__link__icon"><i class="icon-up-right-arrow"></i></span>{{button}}</a>
                            </div>
                        </div>
                    </div>
`;

export const articles = `<section class="blog-one">
            <div class="container">
                <div class="sec-title text-center">
                    <div class="sec-title__tagline bw-split-in-up-fast"><span class="sec-title__tagline__border"></span>{{tagline}}<span class="sec-title__tagline__border"></span></div>
                    <h3 class="sec-title__title bw-split-in-up">{{heading:lines}}</h3>
                </div>
                <div class="blog-one__carousel careold-owl__carousel careold-owl__carousel--with-shadow careold-owl__carousel--basic-nav owl-carousel owl-theme" data-owl-options="{
				&quot;items&quot;: 1,
				&quot;margin&quot;: 30,
				&quot;loop&quot;: false,
				&quot;smartSpeed&quot;: 700,
				&quot;nav&quot;: false,
				&quot;navText&quot;: [&quot;<span class=\\&quot;fa fa-angle-left\\&quot;></span>&quot;,&quot;<span class=\\&quot;fa fa-angle-right\\&quot;></span>&quot;],
				&quot;dots&quot;: true,
				&quot;autoplay&quot;: false,
				&quot;responsive&quot;: {
					&quot;0&quot;: {
						&quot;items&quot;: 1
					},
					&quot;768&quot;: {
						&quot;items&quot;: 2
					},
					&quot;992&quot;: {
						&quot;items&quot;: 3
					}
				}
			}">
                    {{items:html}}
                </div>
            </div>
        </section>
`;
