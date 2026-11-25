'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">Smart Bike Share London - Angular front end</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search">
    <input type="text" placeholder="Type to search">
    <button type="button"
        class="search-input-clear"
        aria-label="Clear search"
        data-search-input-clear>&times;</button>
</div>
` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Getting started</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Overview
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        README
                                </a>
                            </li>
                                <li class="link">
                                    <a href="architecture.html" data-type="chapter-link">
                                        <span class="icon ion-ios-git-branch"></span>Architecture
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencies
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Properties
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Components</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/AdminDashboard.html" data-type="entity-link" >AdminDashboard</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminReviews.html" data-type="entity-link" >AdminReviews</a>
                            </li>
                            <li class="link">
                                <a href="components/App.html" data-type="entity-link" >App</a>
                            </li>
                            <li class="link">
                                <a href="components/BarChart.html" data-type="entity-link" >BarChart</a>
                            </li>
                            <li class="link">
                                <a href="components/BookLater.html" data-type="entity-link" >BookLater</a>
                            </li>
                            <li class="link">
                                <a href="components/Fault.html" data-type="entity-link" >Fault</a>
                            </li>
                            <li class="link">
                                <a href="components/Faults.html" data-type="entity-link" >Faults</a>
                            </li>
                            <li class="link">
                                <a href="components/Home.html" data-type="entity-link" >Home</a>
                            </li>
                            <li class="link">
                                <a href="components/Login.html" data-type="entity-link" >Login</a>
                            </li>
                            <li class="link">
                                <a href="components/ManageBikes.html" data-type="entity-link" >ManageBikes</a>
                            </li>
                            <li class="link">
                                <a href="components/ManageStations.html" data-type="entity-link" >ManageStations</a>
                            </li>
                            <li class="link">
                                <a href="components/MyBookings.html" data-type="entity-link" >MyBookings</a>
                            </li>
                            <li class="link">
                                <a href="components/MyRide.html" data-type="entity-link" >MyRide</a>
                            </li>
                            <li class="link">
                                <a href="components/Plans.html" data-type="entity-link" >Plans</a>
                            </li>
                            <li class="link">
                                <a href="components/Profile.html" data-type="entity-link" >Profile</a>
                            </li>
                            <li class="link">
                                <a href="components/Receipt.html" data-type="entity-link" >Receipt</a>
                            </li>
                            <li class="link">
                                <a href="components/Register.html" data-type="entity-link" >Register</a>
                            </li>
                            <li class="link">
                                <a href="components/ReportProblem.html" data-type="entity-link" >ReportProblem</a>
                            </li>
                            <li class="link">
                                <a href="components/RideHistory.html" data-type="entity-link" >RideHistory</a>
                            </li>
                            <li class="link">
                                <a href="components/Station.html" data-type="entity-link" >Station</a>
                            </li>
                            <li class="link">
                                <a href="components/StationMap.html" data-type="entity-link" >StationMap</a>
                            </li>
                            <li class="link">
                                <a href="components/Stations.html" data-type="entity-link" >Stations</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Injectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/AdminData.html" data-type="entity-link" >AdminData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/Auth.html" data-type="entity-link" >Auth</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/BookingData.html" data-type="entity-link" >BookingData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/FaultData.html" data-type="entity-link" >FaultData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/MaintenanceData.html" data-type="entity-link" >MaintenanceData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PassData.html" data-type="entity-link" >PassData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RentalData.html" data-type="entity-link" >RentalData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ReviewData.html" data-type="entity-link" >ReviewData</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/StationData.html" data-type="entity-link" >StationData</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#guards-links"' :
                            'data-bs-target="#xs-guards-links"' }>
                            <span class="icon ion-ios-lock"></span>
                            <span>Guards</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="guards-links"' : 'id="xs-guards-links"' }>
                            <li class="link">
                                <a href="guards/authGuard.html" data-type="entity-link" >authGuard</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscellaneous</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/functions.html" data-type="entity-link">Functions</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Routes</a>
                        </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});
